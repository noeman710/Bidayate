"use client";

import { useState } from "react";
import { CircleHelp, MessageCircle, Plus, Search } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { paths } from "@/content/staff";
import type { PageOption, QuestionItem } from "@/lib/admin/types";
import { isWritten, say } from "@/lib/admin/names";
import { uuid } from "@/lib/id";
import { common, panel } from "@/messages/staff";
import { EditSheet } from "../EditSheet";
import { blank, ChoiceField, LocalizedField } from "../fields";
import { Pending, WriteOnce } from "../WriteOnce";
import { Nothing } from "../Nothing";
import { Page } from "../Page";
import { useCollection } from "../preview";
import { useCleanAddress } from "../useCleanAddress";
import { SortableList } from "../SortableList";
import { RowActions } from "./RowActions";

const copy = panel.questions;
const empty = (): QuestionItem => ({ id: uuid(), question: blank(), answer: blank(), page: "" });

export function Questions({
  initial,
  pages,
  adding,
}: {
  initial: QuestionItem[];
  pages: PageOption[];
  /** Starts with the form for a new question. */
  adding: boolean;
}) {
  const { items, save, remove, reorder } = useCollection("questions", initial);
  const [editing, setEditing] = useState<QuestionItem | undefined>(() => (adding ? empty() : undefined));
  useCleanAddress(paths.questions, adding);
  const add = (
    <Button onClick={() => setEditing(empty())}>
      <Plus aria-hidden />
      {copy.add}
    </Button>
  );
  return (
    <Page area="questions" action={items.length > 0 && add}>
      {!items.length && (
        <Nothing icons={[CircleHelp, MessageCircle, Search]} title={copy.empty} lead={copy.emptyLead}>
          {add}
        </Nothing>
      )}
      <SortableList items={items} name={(item) => say(item.question)} onChange={reorder}>
        {(item) => (
          <>
            <div className="grid min-w-0 flex-1 gap-0.5 py-1.5">
              <h2 className="font-medium normal-case">{say(item.question)}</h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">{say(item.answer)}</p>
            </div>
            <Pending item={item} />
            <RowActions
              name={say(item.question)}
              onEdit={() => setEditing(item)}
              onRemove={() => remove(item.id, say(item.question))}
            />
          </>
        )}
      </SortableList>
      <EditSheet
        item={editing}
        title={(item) => (say(item.question) ? common.edit : copy.add)}
        ready={(item) => isWritten(item, [item.question, item.answer])}
        onClose={() => setEditing(undefined)}
        onSave={(item) => save(item, say(item.question))}
      >
        {(draft, set) => (
          <>
            <WriteOnce draft={draft} set={set}>
              {(l, set) => (
                <>
                  <LocalizedField
                    l={l}
                    long
                    rows={2}
                    label={copy.question}
                    value={draft.question}
                    onChange={(question) => set({ question })}
                  />
                  <LocalizedField
                    l={l}
                    long
                    rows={7}
                    label={copy.answer}
                    value={draft.answer}
                    onChange={(answer) => set({ answer })}
                  />
                </>
              )}
            </WriteOnce>
            <ChoiceField
              label={copy.page}
              hint={copy.pageLead}
              placeholder={copy.choosePage}
              value={draft.page}
              options={Object.fromEntries(pages.map(({ id, name }) => [id, name]))}
              onChange={(page) => set({ page })}
            />
          </>
        )}
      </EditSheet>
    </Page>
  );
}
