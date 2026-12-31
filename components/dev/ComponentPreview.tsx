"use client";

import { useState, type ReactNode } from "react";
import { routeId, title, type Locale } from "@/content/routes";
import { choices } from "@/lib/intake";
import { formText } from "@/messages/forms";
import { intake } from "@/messages/intake";
import { questions, text } from "@/messages/site";
import { ui } from "@/messages/staff";
import { CountrySelect } from "../consultation/CountrySelect";
import { Breadcrumb } from "../layout/Breadcrumb";
import { LanguageSwitcher } from "../layout/LanguageSwitcher";
import { Share } from "../ui/Actions";
import { AnimatedTextLink } from "../ui/AnimatedTextLink";
import { Button, IconButton, Trigger } from "../ui/Button";
import { Checkbox, CheckboxGroup, Meter, RadioGroup, Steps } from "../ui/Choice";
import { DatePicker } from "../ui/DatePicker";
import { SearchField, TextareaField, TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { Notice, Pagination } from "../ui/Notice";
import { Select } from "../ui/Select";
import {
  AccordionItem,
  AccordionRoot,
  ConfirmContent,
  ConfirmModal,
  Modal,
  ModalClose,
  ModalContent,
} from "../ui/Surfaces";
import "./preview.css";

const variants = ["primary", "inverse", "secondary", "tertiary", "ghost", "text", "destructive", "danger"] as const;

function Section({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="pv-section">
      <h3 lang="en" dir="ltr">
        {name}
      </h3>
      {children}
    </section>
  );
}
function State({ name, force, children }: { name: string; force?: string; children: ReactNode }) {
  return (
    <div className="pv-state">
      <div data-preview={force}>{children}</div>
      <small lang="en" dir="ltr">
        {name}
      </small>
    </div>
  );
}

function Gallery({ l: start, theme }: { l: Locale; theme: "light" | "dark" }) {
  const [l, setL] = useState(start);
  const [role, setRole] = useState("applicant");
  const [profile, setProfile] = useState("student");
  const [country, setCountry] = useState("spain");
  const [done, setDone] = useState<string[]>(["yes"]);
  const [nav, setNav] = useState(false);
  const t = intake[l];
  const dir = l === "ar" ? "rtl" : "ltr";
  const none = () => {};
  const long = { a: t.labels.consent, b: t.hints[0] };
  const select = { l, label: t.labels.language, options: t.language, placeholder: formText(l, "selectLanguage") };
  const person = {
    l,
    label: t.labels.name,
    placeholder: formText(l, "namePlaceholder"),
    marker: "required" as const,
    required: true,
  };
  const tasks = Object.entries(t.visa);

  return (
    <div className="pv-panel" data-theme={theme} lang={l} dir={dir}>
      <h2 lang="en" dir="ltr">
        {theme === "light" ? "Light" : "Dark"} · {dir.toUpperCase()}
      </h2>

      <Section name="Buttons">
        {variants.map((v) => (
          <div
            key={v}
            className={`pv-row ${v === "inverse" ? "pv-inverse" : ""}`}
            data-theme={v === "inverse" ? "dark" : undefined}
          >
            <State name={v}>
              <Button variant={v}>{t.next}</Button>
            </State>
            <State name="hover" force="hover">
              <Button variant={v}>{t.next}</Button>
            </State>
            <State name="focus" force="focus">
              <Button variant={v}>{t.next}</Button>
            </State>
            <State name="pressed" force="pressed">
              <Button variant={v}>{t.next}</Button>
            </State>
            <State name="disabled">
              <Button variant={v} disabled>
                {t.next}
              </Button>
            </State>
          </div>
        ))}
        <div className="pv-row">
          <State name="small">
            <Button size="small">{t.next}</Button>
          </State>
          <State name="large">
            <Button size="large">{t.next}</Button>
          </State>
          <State name="with icon">
            <Button variant="secondary">
              <Icon name="back" />
              {t.back}
            </Button>
          </State>
          <State name="busy">
            <Button loading={t.sending} spinner={<Icon name="spinner" size={18} />} reserve={[t.sending]}>
              {t.send}
            </Button>
          </State>
          <State name="CTA link">
            <Button href="#main" showArrow>
              {title(l, routeId.consultation)}
            </Button>
          </State>
          <State name="long label">
            <Button variant="secondary">{t.labels.consent}</Button>
          </State>
        </div>
        <div className="pv-row pv-inverse" data-theme="dark">
          <State name="hero CTA">
            <Button href="#main" variant="inverse" size="large" showArrow>
              {title(l, routeId.consultation)}
            </Button>
          </State>
          <State name="hover" force="hover">
            <Button href="#main" variant="inverse" size="large" showArrow>
              {title(l, routeId.consultation)}
            </Button>
          </State>
        </div>
        <div className="pv-row">
          <State name="icon">
            <IconButton icon="menu" label={text(l, "menu")} />
          </State>
          <State name="hover" force="hover">
            <IconButton icon="cross" label={text(l, "close")} />
          </State>
          <State name="focus" force="focus">
            <IconButton icon="edit" label={t.edit} />
          </State>
          <State name="ghost">
            <IconButton variant="ghost" icon="cross" label={text(l, "close")} />
          </State>
          <State name="disabled">
            <IconButton icon="trash" label={ui.delete} disabled />
          </State>
        </div>
      </Section>

      <Section name="Links and navigation">
        <div className="pv-row">
          <State name="link">
            <AnimatedTextLink href="#main">{title(l, routeId.contact)}</AnimatedTextLink>
          </State>
          <State name="hover" force="hover">
            <AnimatedTextLink href="#main">{title(l, routeId.contact)}</AnimatedTextLink>
          </State>
          <State name="focus" force="focus">
            <AnimatedTextLink href="#main">{title(l, routeId.contact)}</AnimatedTextLink>
          </State>
          <State name="emphasis">
            <AnimatedTextLink variant="emphasis" href="#main">
              {title(l, routeId.privacy)}
            </AnimatedTextLink>
          </State>
          <State name="row">
            <AnimatedTextLink variant="row" href="#main">
              {title(l, routeId.services)}
            </AnimatedTextLink>
          </State>
        </div>
        <div className="pv-row">
          <State name="nav trigger">
            <Trigger variant="header" aria-expanded={nav} onClick={() => setNav(!nav)}>
              <span>{title(l, routeId.services)}</span>
            </Trigger>
          </State>
          <State name="hover" force="hover">
            <Trigger variant="header">
              <span>{title(l, routeId.destinations)}</span>
            </Trigger>
          </State>
          <State name="language">
            <LanguageSwitcher l={l} onSelect={setL} />
          </State>
          <State name="hover" force="hover">
            <LanguageSwitcher l={l} onSelect={setL} />
          </State>
          <State name="inline (drawer)">
            <div className="pv-inline">
              <LanguageSwitcher l={l} place="drawer" onSelect={setL} />
            </div>
          </State>
        </div>
        <div className="pv-row">
          <div className="pv-light" data-theme="light">
            <Breadcrumb l={l} id={routeId.family} />
          </div>
          <Pagination
            label={title(l, routeId.blog)}
            page={2}
            pages={4}
            href={() => "#main"}
            format={(n) => new Intl.NumberFormat(l).format(n)}
          />
        </div>
      </Section>

      <Section name="Fields">
        <div className="pv-grid">
          <State name="idle">
            <TextField {...person} />
          </State>
          <State name="hover" force="hover">
            <TextField {...person} defaultValue="Salma Demo" />
          </State>
          <State name="focus" force="focus">
            <TextField {...person} defaultValue="Salma Demo" />
          </State>
          <State name="invalid">
            <TextField label={t.labels.email} icon="email" type="email" defaultValue="salma@" error={t.errors.email} />
          </State>
          <State name="phone">
            <TextField
              label={t.labels.phone}
              icon="call"
              type="tel"
              placeholder={formText(l, "phonePlaceholder")}
              hint={formText(l, "phoneHint")}
            />
          </State>
          <State name="read-only">
            <TextField label={text(l, "copy")} readOnly dir="ltr" defaultValue="https://example.com/blog/" />
          </State>
          <State name="disabled">
            <TextField {...person} disabled defaultValue="Salma Demo" />
          </State>
          <State name="search">
            <SearchField
              label={formText(l, "blogSearchLabel")}
              placeholder={formText(l, "blogSearch")}
              clearLabel={text(l, "clearSearch")}
              defaultValue={title(l, routeId.family)}
            />
          </State>
          <State name="textarea">
            <TextareaField
              l={l}
              marker="optional"
              label={formText(l, "notesLabel")}
              placeholder={formText(l, "notesPlaceholder")}
              hint={t.notesHint}
              rows={3}
            />
          </State>
          <State name="textarea invalid">
            <TextareaField label={formText(l, "notesLabel")} error={t.errors.long} rows={3} defaultValue={t.intro} />
          </State>
        </div>
      </Section>

      <Section name="Radio groups">
        <div className="pv-grid">
          <State name="cards">
            <RadioGroup l={l} label={t.labels.role} options={t.role} value={role} onChange={setRole} />
          </State>
          <State name="hover" force="hover">
            <RadioGroup l={l} label={t.labels.role} options={t.role} value="" onChange={none} />
          </State>
          <State name="focus" force="focus">
            <RadioGroup l={l} label={t.labels.role} options={t.role} value="applicant" onChange={none} />
          </State>
          <State name="invalid">
            <RadioGroup
              l={l}
              label={t.labels.role}
              options={t.role}
              value=""
              onChange={none}
              error={formText(l, "needRole")}
            />
          </State>
          <State name="disabled">
            <RadioGroup l={l} label={t.labels.role} options={t.role} value="helper" onChange={none} disabled />
          </State>
          <State name="rows">
            <RadioGroup
              l={l}
              variant="row"
              label={t.labels.profile}
              options={t.profile}
              value={profile}
              onChange={setProfile}
            />
          </State>
          <State name="long labels">
            <RadioGroup l={l} label={t.labels.purpose} options={long} value="a" onChange={none} />
          </State>
        </div>
      </Section>

      <Section name="Checkboxes and progress">
        <div className="pv-grid">
          <State name="unchecked">
            <Checkbox>{text(l, "copy")}</Checkbox>
          </State>
          <State name="checked">
            <Checkbox defaultChecked>{text(l, "copy")}</Checkbox>
          </State>
          <State name="hover" force="hover">
            <Checkbox>{text(l, "copy")}</Checkbox>
          </State>
          <State name="focus" force="focus">
            <Checkbox defaultChecked>{text(l, "copy")}</Checkbox>
          </State>
          <State name="invalid">
            <Checkbox error={formText(l, "needConsent")}>{t.labels.consent}</Checkbox>
          </State>
          <State name="disabled">
            <Checkbox disabled>{text(l, "copy")}</Checkbox>
          </State>
          <State name="checked disabled">
            <Checkbox disabled defaultChecked>
              {text(l, "copy")}
            </Checkbox>
          </State>
          <State name="card">
            <Checkbox variant="card" defaultChecked>
              {text(l, "copy")}
            </Checkbox>
          </State>
          <State name="group + meter">
            <CheckboxGroup label={t.labels.visa}>
              {tasks.map(([k, v]) => (
                <Checkbox
                  key={k}
                  checked={done.includes(k)}
                  onChange={(on) => setDone(on ? [...done, k] : done.filter((d) => d !== k))}
                >
                  {v}
                </Checkbox>
              ))}
            </CheckboxGroup>
            <Meter
              value={done.length}
              max={tasks.length}
              label={text(l, "checklistProgress")}
              valueLabel={`${done.length} / ${tasks.length}`}
            />
          </State>
          <State name="steps">
            <Steps
              value={2}
              max={4}
              label={title(l, routeId.consultation)}
              valueLabel={t.step.replace("{step}", "2")}
            />
          </State>
        </div>
      </Section>

      <Section name="Selects, combobox and date">
        <div className="pv-grid">
          <State name="placeholder">
            <Select {...select} name="a" />
          </State>
          <State name="selected">
            <Select {...select} name="b" defaultValue="fr" />
          </State>
          <State name="hover" force="hover">
            <Select {...select} name="c" defaultValue="fr" />
          </State>
          <State name="focus" force="focus">
            <Select {...select} name="d" defaultValue="fr" />
          </State>
          <State name="invalid">
            <Select {...select} name="e" error={formText(l, "needLanguage")} />
          </State>
          <State name="disabled">
            <Select {...select} name="f" defaultValue="fr" disabled />
          </State>
          <State name="read-only">
            <Select {...select} name="r" defaultValue="fr" readOnly />
          </State>
          <State name="long list">
            <Select
              l={l}
              name="g"
              label={t.labels.purpose}
              options={choices(l, "purpose")!}
              empty={formText(l, "allPurposes")}
            />
          </State>
          <State name="long label">
            <Select l={l} name="h" label={t.labels.purpose} options={long} defaultValue="a" />
          </State>
          <State name="combobox">
            <CountrySelect
              locale={l}
              caption={t.labels.destination}
              options={choices(l, "destination")!}
              value={country}
              onChange={setCountry}
              control={{ name: "destination", required: false }}
            />
          </State>
          <State name="date">
            <DatePicker l={l} name="date" label={ui.date} />
          </State>
          <State name="date selected">
            <DatePicker l={l} name="date2" label={ui.date} defaultValue="2026-12-15" />
          </State>
          <State name="date disabled">
            <DatePicker l={l} name="date3" label={ui.date} disabled />
          </State>
        </div>
      </Section>

      <Section name="Disclosure, overlays and feedback">
        <AccordionRoot type="single" collapsible defaultValue="prepare" className="pv-faq">
          {questions.map(([key, q, a]) => (
            <AccordionItem key={key} value={key} title={text(l, q)}>
              <p>{text(l, a)}</p>
            </AccordionItem>
          ))}
        </AccordionRoot>
        <div className="actions">
          <Modal.Root>
            <Modal.Trigger asChild>
              <Button variant="secondary">{ui.preview}</Button>
            </Modal.Trigger>
            <ModalContent dir={dir} lang={l}>
              <header className="row">
                <Modal.Title>{t.steps[3]}</Modal.Title>
                <ModalClose label={text(l, "close")} />
              </header>
              <Modal.Description>{t.hints[3]}</Modal.Description>
              <Select {...select} name="m" defaultValue="en" />
            </ModalContent>
          </Modal.Root>
          <Modal.Root>
            <Modal.Trigger asChild>
              <Button variant="secondary">{text(l, "menu")}</Button>
            </Modal.Trigger>
            <ModalContent sheet dir={dir} lang={l} aria-describedby={undefined}>
              <div className="row drawer-top">
                <Modal.Title>{text(l, "menu")}</Modal.Title>
                <ModalClose label={text(l, "close")} />
              </div>
              <div className="drawer-body">
                <p>{t.intro}</p>
              </div>
            </ModalContent>
          </Modal.Root>
          <ConfirmModal.Root>
            <ConfirmModal.Trigger asChild>
              <Button variant="danger">{t.reset}</Button>
            </ConfirmModal.Trigger>
            <ConfirmContent dir={dir} lang={l}>
              <ConfirmModal.Title>{t.reset}</ConfirmModal.Title>
              <ConfirmModal.Description>{t.hints[1]}</ConfirmModal.Description>
              <div className="actions">
                <ConfirmModal.Cancel asChild>
                  <Button variant="secondary">{t.back}</Button>
                </ConfirmModal.Cancel>
                <ConfirmModal.Cancel asChild>
                  <Button variant="destructive">{t.reset}</Button>
                </ConfirmModal.Cancel>
              </div>
            </ConfirmContent>
          </ConfirmModal.Root>
          <Share l={l} />
        </div>
        <Notice>{t.received}</Notice>
        <Notice tone="error">
          <strong>{t.failed}</strong>
          <p>{t.recovery}</p>
        </Notice>
      </Section>
    </div>
  );
}

export default function ComponentPreview() {
  return (
    <div className="pv" data-component-preview>
      <h1>Components</h1>
      <p>
        Development-only preview of the production controls. Hover, focus and pressed samples are pinned; every other
        sample is live.
      </p>
      <Gallery l="en" theme="light" />
      <Gallery l="en" theme="dark" />
      <Gallery l="ar" theme="light" />
      <Gallery l="ar" theme="dark" />
    </div>
  );
}
