<script lang="ts">
  // Every component in every variant and size, to check the look in a browser.
  import {
    Button,
    Checkbox,
    ConfirmButton,
    IconButton,
    Spinner,
    TextInput,
    type ButtonSize,
    type ButtonVariant,
  } from "$lib";

  const variants: ButtonVariant[] = ["primary", "secondary", "danger"];
  const sizes: ButtonSize[] = ["md", "sm"];

  let lastAction = $state("none yet");
  let checked = $state(false);
  let text = $state("");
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
