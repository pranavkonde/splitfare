import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { expect, it } from "vitest";
import { Form, FormField, FormItem, FormLabel, FormControl, FormDescription } from "../components/ui/form";

function Example({ button }: { button: boolean }) {
  const form = useForm({ defaultValues: { amount: "" } });
  return (
    <Form {...form}>
      <FormField control={form.control} name="amount" render={() => (
        <FormItem>
          <FormLabel>Amount</FormLabel>
          <FormControl>{button ? <button type="button" /> : <input />}</FormControl>
          <FormDescription>Enter the amount</FormDescription>
        </FormItem>
      )} />
    </Form>
  );
}

for (const tag of ["input", "button"]) {
  it(`associates the label and description with the ${tag}`, () => {
    const html = renderToStaticMarkup(<Example button={tag === "button"} />);
    const id = html.match(/for="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    const control = html.match(new RegExp("<" + tag + "[^>]*>"))?.[0];
    expect(control).toContain(`id="${id}"`);
    const description = html.match(/<p id="([^"]+)"/)?.[1];
    expect(description).toBeTruthy();
    expect(control).toContain(`aria-describedby="${description}"`);
  });
}
