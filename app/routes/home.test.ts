import { describe, expect, it } from "vitest";

import { meta } from "./home";

describe("home meta", () => {
  it("sets the site title", () => {
    expect(meta()).toContainEqual({ title: "Kitfud" });
  });

  it("sets a non-empty description", () => {
    const tag = meta().find(
      (descriptor) => "name" in descriptor && descriptor.name === "description",
    );
    const content = tag && "content" in tag ? tag.content : undefined;

    expect(content).toBeTypeOf("string");
    expect(content).not.toBe("");
  });
});
