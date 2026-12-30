import { AnimatedTextLink } from "@/components/ui/AnimatedTextLink";
import { areas, guidance, paths, ui, type Query } from "@/components/admin/content";
import { Submit } from "@/components/admin/Dialogs";
import { day, Records, Timestamp } from "@/components/admin/Records";
import { Workspace } from "@/components/admin/Workspace";
import { Icon } from "@/components/ui/Icon";
import { DatePicker } from "@/components/ui/DatePicker";
import { SearchField } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { title } from "@/content/routes";
import { serviceIds } from "@/content/services";
import { backend } from "@/lib/backend";
import type { InboxFilters } from "@/lib/backend/types";
import { choices, display } from "@/lib/intake";
import { filterInbox } from "../actions";
import { requireStaff } from "../auth";

export const metadata = { title: areas.inbox };

function Filters({ values }: { values?: InboxFilters }) {
  const selectors = {
    purpose: choices("en", "purpose")!,
    language: choices("en", "language")!,
    status: { read: ui.read, unread: ui.unread },
  };
  return (
    <form action={filterInbox} className="staff-filters" key={JSON.stringify(values)}>
      <SearchField
        label={guidance.search.label}
        placeholder={guidance.search.placeholder}
        clearLabel={ui.clearSearch}
        name="search"
        defaultValue={values?.search}
        maxLength={150}
      />
      {(Object.keys(selectors) as (keyof typeof selectors)[]).map((key) => (
        <Select
          key={key}
          l="en"
          name={key}
          label={ui[key]}
          options={selectors[key]}
          empty={guidance.any[key]}
          defaultValue={values?.[key]}
          submit
        />
      ))}
      <DatePicker l="en" name="date" label={ui.date} placeholder={guidance.any.date} defaultValue={values?.date} />
      <div className="actions">
        <Submit>
          <Icon name="search" />
          {ui.filter}
        </Submit>
        <Submit secondary name="clear" value="1">
          {ui.clear}
        </Submit>
      </div>
    </form>
  );
}

export default async function Inbox({ searchParams }: { searchParams: Query }) {
  const { role, filters } = await requireStaff();
  const rows = (await backend.submissions.list())
    .filter(({ created, unread, fields }) => {
      if (!filters) return true;
      const { search, date, purpose, language, status } = filters;
      return (
        (!purpose || purpose === fields.purpose) &&
        (!language || language === fields.language) &&
        (!date || date === day(created)) &&
        (!status || unread === (status === "unread")) &&
        (!search ||
          Object.entries(fields).some(([key, value]) =>
            display("en", key, value, fields.purpose).toLowerCase().includes(search.toLowerCase()),
          ))
      );
    })
    .map(({ id, created, unread, fields }) => ({
      id,
      cells: [
        <AnimatedTextLink key="name" variant="emphasis" href={paths.submission(id)}>
          <bdi>{fields.name}</bdi>
        </AnimatedTextLink>,
        serviceIds.includes(Number(fields.purpose))
          ? title("en", Number(fields.purpose))
          : display("en", "purpose", fields.purpose),
        display("en", "language", fields.language),
        <Timestamp key="date" created={created} />,
        unread ? <strong key="status">{ui.unread}</strong> : ui.read,
      ],
    }));
  return (
    <Workspace role={role} area="inbox" notice={(await searchParams).notice}>
      <Filters values={filters} />
      {rows.length ? (
        <Records labels={[ui.name, ui.purpose, ui.language, ui.date, ui.status]} rows={rows} />
      ) : (
        <div className="staff-empty">
          <h2>{filters ? ui.noRecords : ui.emptyInbox}</h2>
          {!filters && <p>{ui.emptyInboxLead}</p>}
        </div>
      )}
      <p>{ui.time}</p>
    </Workspace>
  );
}
