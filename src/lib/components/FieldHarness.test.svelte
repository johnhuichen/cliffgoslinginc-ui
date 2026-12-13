<script lang="ts">
  // Renders a Field around one of the inputs it supports, for Field's tests.
  import Checkbox from "./Checkbox.svelte";
  import Field from "./Field.svelte";
  import Select from "./Select.svelte";
  import Textarea from "./Textarea.svelte";
  import TextInput from "./TextInput.svelte";

  let {
    kind,
    hint,
    error,
  }: {
    kind: "text-input" | "textarea" | "select" | "checkbox";
    hint?: string;
    error?: string;
  } = $props();
</script>

<Field label="Label" {hint} {error}>
  {#snippet children(control)}
    {#if kind === "text-input"}
      <TextInput {...control} testId="input" />
    {:else if kind === "textarea"}
      <Textarea {...control} testId="input" />
    {:else if kind === "select"}
      <Select {...control} options={[]} testId="input" />
    {:else}
      <Checkbox
        {...control}
        label="Option"
        checked={false}
        onchange={() => {}}
        testId="input"
      />
    {/if}
  {/snippet}
</Field>
