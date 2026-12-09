import { MockKnappRepository, MockSearchRepository } from "./repositories";
describe("mock data", () => {
  it("provides twelve complete Knapps", async () => {
    const items = await new MockKnappRepository().list();
    expect(items).toHaveLength(12);
    expect(
      items.every(
        (x) => x.sections.length === 6 && x.references.length && x.quiz.length,
      ),
    ).toBe(true);
  });
  it("searches by title", async () => {
    expect((await new MockSearchRepository().search("UPI"))[0].title).toBe(
      "How UPI Works",
    );
  });
});
