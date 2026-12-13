<script lang="ts">
  // Every component in every variant and size, to check the look in a browser.
  import {
    Accordion,
    Alert,
    Badge,
    Button,
    Card,
    Checkbox,
    ConfirmButton,
    ConfirmModal,
    CopyField,
    DataTable,
    DropdownMenu,
    Field,
    HelpTooltip,
    IconButton,
    Modal,
    Popover,
    RadioGroup,
    Select,
    Spinner,
    Switch,
    Tabs,
    Textarea,
    TextInput,
    ToastStack,
    ToastStore,
    Tooltip,
    type AccordionItem,
    type AlertVariant,
    type BadgeVariant,
    type ButtonSize,
    type ButtonVariant,
    type ColumnDef,
    type MenuItem,
    type ModalSize,
    type SelectOption,
    type SortDir,
    type TabItem,
    type ToastType,
  } from "$lib";

  const variants: ButtonVariant[] = ["primary", "secondary", "danger"];
  const sizes: ButtonSize[] = ["md", "sm"];
  const modalSizes: ModalSize[] = ["sm", "md", "lg"];
  const badgeVariants: BadgeVariant[] = [
    "neutral",
    "primary",
    "success",
    "warning",
    "danger",
  ];
  const alertVariants: AlertVariant[] = [
    "info",
    "success",
    "warning",
    "danger",
  ];
  let dismissedAlert = $state(false);

  const faqItems: AccordionItem[] = [
    { id: "what", title: "What is it?", content: faqWhat },
    { id: "who", title: "Who is it for?", content: faqWho },
    { id: "cost", title: "What does it cost?", content: faqCost },
  ];
  let faqOpen = $state(["what"]);
  let singleOpen: string[] = $state([]);

  const viewTabs: TabItem[] = [
    { id: "current", label: "Current view", content: currentView },
    { id: "saved", label: "Saved view", content: savedView },
    { id: "history", label: "History", content: viewHistory },
  ];
  let selectedTab = $state("current");

  let menuChoice = $state("none yet");
  const accountItems: MenuItem[] = [
    { label: "Profile", icon: "fa-user", href: "#profile" },
    {
      label: "Settings",
      icon: "fa-gear",
      onselect: () => (menuChoice = "Settings"),
    },
    {
      label: "Sign out",
      icon: "fa-right-from-bracket",
      onselect: () => (menuChoice = "Sign out"),
    },
  ];
  const actionItems: MenuItem[] = [
    { label: "Rename", onselect: () => (menuChoice = "Rename") },
    { label: "Duplicate", onselect: () => (menuChoice = "Duplicate") },
    { label: "Archive (unavailable)", disabled: true },
    { label: "Delete", onselect: () => (menuChoice = "Delete") },
  ];

  let lastAction = $state("none yet");
  let checked = $state(false);
  let checkedByDefault = $state(true);
  let text = $state("");
  let notes = $state("");
  let operator = $state("eq");
  let colour = $state("");
  const operators: SelectOption[] = [
    { value: "eq", label: "is" },
    { value: "neq", label: "is not" },
    { value: "contains", label: "contains" },
    { value: "regex", label: "matches (unavailable)", disabled: true },
  ];
  const colours: SelectOption[] = [
    { value: "red", label: "Red" },
    { value: "yellow", label: "Yellow" },
    { value: "purple", label: "Purple" },
  ];
  let notificationsOn = $state(false);
  let autosaveOn = $state(true);

  let username = $state("");
  const usernameError = $derived(
    /\s/.test(username) ? "A username can't contain spaces." : undefined,
  );
  let termsAccepted = $state(false);
  let period = $state("week");
  let size: string | undefined = $state();
  const periods: SelectOption[] = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ];
  const shirtSizes: SelectOption[] = [
    { value: "s", label: "Small" },
    { value: "m", label: "Medium" },
    { value: "l", label: "Large (sold out)", disabled: true },
  ];

  type OpenModal =
    | {
        kind: "modal";
        size: ModalSize;
        closeOnBackdropClick: boolean;
        showCloseButton: boolean;
        padded: boolean;
      }
    | { kind: "confirm"; variant: ButtonVariant; withInput: boolean };
  let openModal: OpenModal | undefined = $state();
  let email = $state("");

  const toasts = new ToastStore({ autoDismissMs: 10_000 });
  const toastTypes: ToastType[] = ["info", "warning", "error"];

  type Fruit = { name: string; colour: string; stock: number };
  const fruits: Fruit[] = [
    { name: "Apple", colour: "Red", stock: 12 },
    { name: "Banana", colour: "Yellow", stock: 0 },
    { name: "Cherry", colour: "Red", stock: 48 },
    { name: "Grape", colour: "Purple", stock: 7 },
  ];
  let sortCol: string | undefined = $state();
  let sortDir: SortDir = $state(null);
  const fruitColumns: ColumnDef<Fruit>[] = [
    {
      key: "name",
      label: "Name",
      compare: (a, b) => a.name.localeCompare(b.name),
      render: nameCell,
    },
    { key: "colour", label: "Colour", render: colourCell },
    {
      key: "stock",
      label: "Stock",
      align: "right",
      compare: (a, b) => a.stock - b.stock,
      render: stockCell,
    },
  ];
  const sortedFruits = $derived.by(() => {
    const compare = fruitColumns.find((col) => col.key === sortCol)?.compare;
    if (!compare || !sortDir) return fruits;
    const sorted = fruits.toSorted(compare);
    return sortDir === "asc" ? sorted : sorted.reverse();
  });

  function closeModal(action: string) {
    lastAction = action;
    openModal = undefined;
  }
</script>

{#snippet nameCell(fruit: Fruit)}
  {fruit.name}
{/snippet}

{#snippet colourCell(fruit: Fruit)}
  {fruit.colour}
{/snippet}

{#snippet stockCell(fruit: Fruit)}
  {fruit.stock}
{/snippet}

{#snippet totalFooter()}
  <tr class="data-table-header">
    <td class="data-table-cell" colspan="2">Total</td>
    <td class="data-table-cell text-right">
      {fruits.reduce((sum, fruit) => sum + fruit.stock, 0)}
    </td>
  </tr>
{/snippet}

{#snippet faqWhat()}
  A set of Svelte components shared by several apps.
{/snippet}

{#snippet faqWho()}
  Anyone building one of those apps.
{/snippet}

{#snippet faqCost()}
  Nothing; it's MIT licensed.
{/snippet}

{#snippet currentView()}
  The columns, filters and sort order in use now.
{/snippet}

{#snippet savedView()}
  The view saved last, which Apply restores.
{/snippet}

{#snippet viewHistory()}
  Earlier saved views.
{/snippet}

{#snippet section(title: string)}
  <h2 class="mb-3 text-lg font-semibold">{title}</h2>
{/snippet}

<main class="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-10">
  <header>
    <h1 class="text-2xl font-bold">@cliffgoslinginc/ui</h1>
    <p class="text-sm text-muted">Last action: {lastAction}</p>
  </header>

  <section>
    {@render section("Button")}
    {#each sizes as size (size)}
      <div class="mb-3 flex flex-wrap items-center gap-3">
        {#each variants as variant (variant)}
          <Button
            {variant}
            {size}
            onclick={() => (lastAction = `${variant} ${size}`)}
          >
            {variant}
            {size}
          </Button>
          <Button {variant} {size} disabled>disabled</Button>
          <Button {variant} {size} href="#button">link</Button>
        {/each}
        <Button {size}>
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
          With icon
        </Button>
      </div>
    {/each}
  </section>

  <section>
    {@render section("IconButton")}
    <div class="flex items-center gap-3">
      <IconButton
        icon="fa-copy"
        aria-label="Copy"
        onclick={() => (lastAction = "copy")}
      />
      <IconButton
        icon="fa-circle-info"
        aria-label="Info"
        onclick={() => (lastAction = "info")}
      />
      <IconButton
        icon="fa-xmark"
        aria-label="Close"
        onclick={() => (lastAction = "close")}
      />
      <IconButton icon="fa-trash" aria-label="Delete" disabled />
    </div>
  </section>

  <section>
    {@render section("ConfirmButton")}
    {#each sizes as size (size)}
      <div class="mb-3 flex flex-wrap items-center gap-3">
        {#each variants as variant (variant)}
          <ConfirmButton
            label={variant === "danger" ? "Delete" : "Apply"}
            {variant}
            {size}
            ariaLabel="{variant} {size} confirm button"
            onconfirm={() => (lastAction = `confirmed ${variant} ${size}`)}
          />
        {/each}
      </div>
    {/each}
  </section>

  <section>
    {@render section("Modal")}
    <div class="flex flex-wrap items-center gap-3">
      {#each modalSizes as size (size)}
        <Button
          variant="secondary"
          size="sm"
          onclick={() =>
            (openModal = {
              kind: "modal",
              size,
              closeOnBackdropClick: true,
              showCloseButton: true,
              padded: true,
            })}
        >
          {size}
        </Button>
      {/each}
      <Button
        variant="secondary"
        size="sm"
        onclick={() =>
          (openModal = {
            kind: "modal",
            size: "md",
            closeOnBackdropClick: false,
            showCloseButton: false,
            padded: true,
          })}
      >
        No backdrop close, no × button
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onclick={() =>
          (openModal = {
            kind: "modal",
            size: "md",
            closeOnBackdropClick: true,
            showCloseButton: true,
            padded: false,
          })}
      >
        Unpadded, with a header
      </Button>
    </div>
  </section>

  <section>
    {@render section("ConfirmModal")}
    <div class="flex flex-wrap items-center gap-3">
      {#each variants as variant (variant)}
        <Button
          variant="secondary"
          size="sm"
          onclick={() =>
            (openModal = { kind: "confirm", variant, withInput: false })}
        >
          {variant} confirm
        </Button>
      {/each}
      <Button
        variant="secondary"
        size="sm"
        onclick={() =>
          (openModal = {
            kind: "confirm",
            variant: "primary",
            withInput: true,
          })}
      >
        With an input
      </Button>
    </div>
  </section>

  <section>
    {@render section("Popover, HelpTooltip and Tooltip")}
    <div class="flex items-center justify-between gap-3">
      <span class="inline-flex items-center gap-1 text-sm">
        Price to earnings
        <HelpTooltip aria-label="About price to earnings">
          Share price divided by earnings per share.
        </HelpTooltip>
      </span>
      <Popover>
        {#snippet trigger({ open })}
          <Button variant="secondary" size="sm" aria-expanded={open}>
            Popover on the right edge
          </Button>
        {/snippet}
        Opens to the left because the trigger is in the right half.
      </Popover>
    </div>
    <div class="mt-4 flex items-center justify-between gap-3">
      <div class="flex items-center gap-1">
        <Tooltip text="Copy link">
          <IconButton icon="fa-copy" aria-label="Copy link" />
        </Tooltip>
        <Tooltip text="Download" placement="below" testId="below-tooltip">
          <IconButton icon="fa-download" aria-label="Download" />
        </Tooltip>
        <Tooltip text="Settings" placement="beside" testId="beside-tooltip">
          <IconButton icon="fa-gear" aria-label="Settings" />
        </Tooltip>
        <Tooltip
          text="A long name that doesn't fit in its column"
          testId="truncated-tooltip"
        >
          <span class="w-32 truncate text-sm">
            A long name that doesn't fit in its column
          </span>
        </Tooltip>
      </div>
      <Tooltip text="Lines up with the right edge" testId="right-tooltip">
        <Button variant="secondary" size="sm">Tooltip on the right edge</Button>
      </Tooltip>
    </div>
  </section>

  <section>
    {@render section("Toast")}
    <div class="flex flex-wrap items-center gap-3">
      {#each toastTypes as type (type)}
        <Button
          variant="secondary"
          size="sm"
          onclick={() => toasts.push(type, `A ${type} toast.`)}
        >
          {type}
        </Button>
      {/each}
    </div>
  </section>

  <section>
    {@render section("DataTable")}
    <div class="flex flex-col gap-6">
      <DataTable
        columns={fruitColumns}
        rows={sortedFruits}
        {sortCol}
        {sortDir}
        onSortChange={(col, dir) => {
          sortCol = col;
          sortDir = dir;
        }}
        rowClass={(fruit) =>
          fruit.stock === 0 ? "text-danger font-semibold" : undefined}
        footer={totalFooter}
      />
      <DataTable
        columns={fruitColumns}
        rows={fruits}
        width="fit"
        testId="fit-table"
      />
      <DataTable
        columns={fruitColumns}
        rows={[]}
        width="fit"
        emptyMessage="No fruit"
        testId="empty-table"
      />
    </div>
  </section>

  <section>
    {@render section("Spinner")}
    <Spinner />
  </section>

  <section>
    {@render section("Checkbox")}
    <div class="flex flex-wrap items-center gap-6">
      <Checkbox
        label="Show details"
        {checked}
        onchange={(next) => (checked = next)}
      />
      <Checkbox
        label="Starts checked"
        checked={checkedByDefault}
        onchange={(next) => (checkedByDefault = next)}
        testId="checked-checkbox"
      />
    </div>
  </section>

  <section>
    {@render section("TextInput")}
    <div class="flex flex-wrap items-center gap-3">
      <TextInput bind:value={text} placeholder="Type here" />
      <TextInput type="email" placeholder="you@example.com" />
      <TextInput value="Disabled" disabled />
      <span class="text-sm text-muted">Value: {text}</span>
    </div>
  </section>

  <section>
    {@render section("Textarea")}
    <div class="flex flex-wrap items-start gap-3">
      <Textarea
        bind:value={notes}
        rows={3}
        placeholder="Ctrl+Enter submits, Escape cancels"
        class="w-80"
        onsubmit={() => (lastAction = `submitted "${notes}"`)}
        oncancel={() => {
          notes = "";
          lastAction = "textarea cancelled";
        }}
      />
      <Textarea rows={3} placeholder="No shortcuts" testId="plain-textarea" />
      <Textarea rows={3} value="Disabled" disabled testId="disabled-textarea" />
    </div>
  </section>

  <section>
    {@render section("Select")}
    <div class="flex flex-wrap items-center gap-3">
      <Select options={operators} bind:value={operator} aria-label="Operator" />
      <Select
        options={colours}
        bind:value={colour}
        placeholder="Select…"
        aria-label="Colour"
        class="w-40"
        testId="placeholder-select"
      />
      <Select
        options={colours}
        value="red"
        disabled
        aria-label="Disabled"
        testId="disabled-select"
      />
      <span class="text-sm text-muted">Value: {operator}, {colour}</span>
    </div>
  </section>

  <section>
    {@render section("Switch")}
    <div class="flex flex-wrap items-center gap-6">
      <Switch
        label="Notifications"
        checked={notificationsOn}
        onchange={(next) => (notificationsOn = next)}
      />
      <Switch
        label="Starts on"
        checked={autosaveOn}
        onchange={(next) => (autosaveOn = next)}
        testId="on-switch"
      />
      <Switch
        label="Disabled"
        checked={false}
        onchange={() => {}}
        disabled
        testId="disabled-switch"
      />
    </div>
  </section>

  <section>
    {@render section("Field")}
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
      <Field label="Name">
        {#snippet children(control)}
          <TextInput {...control} placeholder="Label only" />
        {/snippet}
      </Field>
      <Field
        label="Username"
        hint="Type a space to see the error."
        error={usernameError}
      >
        {#snippet children(control)}
          <TextInput {...control} bind:value={username} />
        {/snippet}
      </Field>
      <Field label="Email" error="Enter a valid email address.">
        {#snippet children(control)}
          <TextInput {...control} type="email" value="not-an-email" />
        {/snippet}
      </Field>
      <Field label="Notes" hint="Optional.">
        {#snippet children(control)}
          <Textarea {...control} rows={3} />
        {/snippet}
      </Field>
      <Field label="Colour" error="Pick a colour.">
        {#snippet children(control)}
          <Select {...control} options={colours} placeholder="Select…" />
        {/snippet}
      </Field>
      <Field
        label="Terms"
        error={termsAccepted ? undefined : "Accept the terms to continue."}
      >
        {#snippet children(control)}
          <Checkbox
            {...control}
            label="I accept the terms"
            checked={termsAccepted}
            onchange={(next) => (termsAccepted = next)}
          />
        {/snippet}
      </Field>
    </div>
  </section>

  <section>
    {@render section("RadioGroup")}
    <div class="flex flex-wrap gap-10">
      <RadioGroup legend="Period" options={periods} bind:value={period} />
      <RadioGroup
        legend="Size, none selected"
        options={shirtSizes}
        bind:value={size}
        testId="size-radio-group"
      />
      <span class="text-sm text-muted">Value: {period}, {size ?? "none"}</span>
    </div>
  </section>

  <section>
    {@render section("Badge")}
    <div class="flex flex-wrap items-center gap-3">
      {#each badgeVariants as variant (variant)}
        <Badge {variant}>{variant}</Badge>
      {/each}
      <Badge variant="success">
        <i class="fa-solid fa-check" aria-hidden="true"></i>
        With icon
      </Badge>
    </div>
  </section>

  <section>
    {@render section("Alert")}
    <div class="flex flex-col gap-3">
      {#each alertVariants as variant (variant)}
        <Alert {variant} title="A {variant} alert">
          The message explains what happened and what to do next.
        </Alert>
      {/each}
      <Alert>Without a title.</Alert>
      {#if dismissedAlert}
        <Button
          variant="secondary"
          size="sm"
          class="self-start"
          onclick={() => (dismissedAlert = false)}
        >
          Show the dismissible alert
        </Button>
      {:else}
        <Alert
          variant="warning"
          title="Dismissible"
          ondismiss={() => (dismissedAlert = true)}
          testId="dismissible-alert"
        >
          The × removes this alert.
        </Alert>
      {/if}
    </div>
  </section>

  <section>
    {@render section("Card")}
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
      <Card>Body only.</Card>
      <Card>
        {#snippet header()}
          Header
          <Badge variant="primary" class="ml-auto">New</Badge>
        {/snippet}
        A header with a title and a badge.
      </Card>
      <Card testId="footer-card">
        {#snippet header()}
          Header and footer
        {/snippet}
        A header above and actions below.
        {#snippet footer()}
          <Button size="sm">Save</Button>
          <Button variant="secondary" size="sm">Cancel</Button>
        {/snippet}
      </Card>
    </div>
  </section>

  <section>
    {@render section("Accordion")}
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <div class="flex flex-col gap-2">
        <Accordion items={faqItems} bind:open={faqOpen} />
        <span class="text-sm text-muted">
          Open: {faqOpen.join(", ") || "none"}
        </span>
      </div>
      <div class="flex flex-col gap-2">
        <Accordion
          items={faqItems}
          single
          bind:open={singleOpen}
          testId="single-accordion"
        />
        <span class="text-sm text-muted">
          One at a time. Open: {singleOpen.join(", ") || "none"}
        </span>
      </div>
    </div>
  </section>

  <section>
    {@render section("Tabs")}
    <Tabs items={viewTabs} bind:value={selectedTab} />
    <p class="mt-2 text-sm text-muted">Selected: {selectedTab}</p>
  </section>

  <section>
    {@render section("DropdownMenu")}
    <div class="flex items-center gap-3">
      <DropdownMenu items={actionItems} testId="actions-menu">
        {#snippet trigger(props)}
          <Button variant="secondary" size="sm" {...props}>
            Actions
            <i class="fa-solid fa-chevron-down text-xs" aria-hidden="true"></i>
          </Button>
        {/snippet}
      </DropdownMenu>
      <span class="text-sm text-muted">Chosen: {menuChoice}</span>
      <DropdownMenu items={accountItems} class="ml-auto">
        {#snippet trigger(props)}
          <IconButton icon="fa-user" aria-label="Account" {...props} />
        {/snippet}
      </DropdownMenu>
    </div>
  </section>

  <section>
    {@render section("CopyField")}
    <div class="flex flex-col gap-3">
      <CopyField value="https://example.com/retro/3f9c2a" class="w-96" />
      <CopyField
        value="https://example.com/a/very/long/link/that/is/truncated/because/it/does/not/fit/in/the/box"
        aria-label="Copy link"
        class="w-72"
        testId="long-copy-field"
      />
    </div>
  </section>
</main>

<ToastStack store={toasts} />

{#if openModal?.kind === "modal" && !openModal.padded}
  <Modal
    size={openModal.size}
    padded={false}
    onclose={() => closeModal("modal closed")}
  >
    <h2
      class="flex items-center gap-1 border-b border-border-subtle px-6 py-4 text-lg font-semibold"
    >
      An unpadded modal
      <HelpTooltip aria-label="About this modal">
        Escape closes this tooltip first, then the modal.
      </HelpTooltip>
    </h2>
    <p class="px-6 py-4 text-sm text-slate-700">
      The header's border runs edge to edge.
    </p>
  </Modal>
{:else if openModal?.kind === "modal"}
  <Modal
    size={openModal.size}
    closeOnBackdropClick={openModal.closeOnBackdropClick}
    showCloseButton={openModal.showCloseButton}
    onclose={() => closeModal("modal closed")}
  >
    <h2 class="text-lg font-semibold">A {openModal.size} modal</h2>
    <p class="mt-2 text-sm text-slate-700">
      Escape closes it{openModal.closeOnBackdropClick
        ? ", and so does a click outside."
        : "; a click outside doesn't."}
    </p>
    <Button class="mt-6" size="sm" onclick={() => closeModal("modal done")}>
      Done
    </Button>
  </Modal>
{:else if openModal?.kind === "confirm" && openModal.withInput}
  <ConfirmModal
    message="Enter the email address this board was created with."
    confirmLabel="Send"
    confirmVariant={openModal.variant}
    onconfirm={() => closeModal(`sent to ${email}`)}
    oncancel={() => closeModal("cancelled")}
  >
    <TextInput
      type="email"
      bind:value={email}
      aria-label="Email"
      class="w-full"
    />
  </ConfirmModal>
{:else if openModal?.kind === "confirm"}
  <ConfirmModal
    message="Delete this card?"
    confirmLabel="Delete"
    confirmVariant={openModal.variant}
    onconfirm={() => closeModal("confirmed")}
    oncancel={() => closeModal("cancelled")}
  />
{/if}
