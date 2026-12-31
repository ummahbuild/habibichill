import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BlogList from "@/pages/BlogList";
import { blogPosts } from "@/data/blogPosts";

afterEach(cleanup);

describe("article discovery", () => {
  it("uses compact accessible filters without hundreds of tag buttons", () => {
    render(<MemoryRouter initialEntries={["/blogs"]}><BlogList /></MemoryRouter>);
    const filters = screen.getByRole("region", { name: "Article filters" });
    expect(within(filters).getByRole("searchbox", { name: "Search articles" })).toBeInTheDocument();
    expect(within(filters).getByRole("combobox", { name: "Category" })).toBeInTheDocument();
    expect(within(filters).getByRole("combobox", { name: "Topic" })).toBeInTheDocument();
    expect(within(filters).getAllByRole("button").length).toBeLessThanOrEqual(6);
    expect(within(filters).getByRole("status")).toHaveTextContent(`${blogPosts.length} articles`);
  });

  it("honors a linked topic and clears all filters", () => {
    const tag = blogPosts[0].tags[0];
    render(<MemoryRouter initialEntries={[`/blogs?tag=${encodeURIComponent(tag)}`]}><BlogList /></MemoryRouter>);
    const filters = screen.getByRole("region", { name: "Article filters" });
    expect(within(filters).getByRole("combobox", { name: "Topic" })).toHaveValue(tag);
    const count = blogPosts.filter(post => post.tags.includes(tag)).length;
    expect(within(filters).getByRole("status")).toHaveTextContent(`${count} article`);
    fireEvent.click(within(filters).getByRole("button", { name: "Clear all filters" }));
    expect(within(filters).getByRole("combobox", { name: "Topic" })).toHaveValue("");
    expect(within(filters).getByRole("status")).toHaveTextContent(`${blogPosts.length} articles`);
  });
});
