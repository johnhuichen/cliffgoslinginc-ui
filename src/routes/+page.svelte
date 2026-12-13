<script lang="ts">
  // Every component in every variant and size, to check the look in a browser.
  import {
    Button,
    Checkbox,
    ConfirmButton,
    ConfirmModal,
    HelpTooltip,
    IconButton,
    Modal,
    Popover,
    Spinner,
    TextInput,
    type ButtonSize,
    type ButtonVariant,
    type ModalSize,
  } from "$lib";

  const variants: ButtonVariant[] = ["primary", "secondary", "danger"];
  const sizes: ButtonSize[] = ["md", "sm"];
  const modalSizes: ModalSize[] = ["sm", "md", "lg"];

  let lastAction = $state("none yet");
  let checked = $state(false);
  let text = $state("");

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

  function closeModal(action: string) {
    lastAction = action;
    openModal = undefined;
  }
</script>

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
    {@render section("Popover and HelpTooltip")}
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
  </section>

  <section>
    {@render section("Spinner")}
    <Spinner />
  </section>

  <section>
    {@render section("Checkbox")}
    <Checkbox
      label="Show details"
      {checked}
      onchange={(next) => (checked = next)}
    />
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
</main>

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
