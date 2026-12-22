import { MockCategoryRepository, MockKnappRepository, MockNewsRepository, MockQuizRepository, MockSearchRepository } from "./mock/repositories";

describe("mock repositories", () => {
  it("provides seven categories and twenty complete Knapps", async () => {
    const categories = await new MockCategoryRepository().list();
    const knapps = await new MockKnappRepository().list();
    expect(categories).toHaveLength(7);
    expect(knapps).toHaveLength(20);
    expect(knapps.every((item) => item.what && item.why && item.when && item.where && item.who && item.how && item.references.length && item.relatedIds.length)).toBe(true);
  });
  it("returns newest Knapps and news first and supports category filtering", async () => {
    const knappRepository = new MockKnappRepository();
    const items = await knappRepository.list("economy");
    expect(items.every((item) => item.categoryId === "economy")).toBe(true);
    expect(Date.parse(items[0].publishedAt)).toBeGreaterThanOrEqual(Date.parse(items[1].publishedAt));
    const news = await new MockNewsRepository().list(undefined, 1, 20);
    expect(news).toHaveLength(20);
    expect(Date.parse(news[0].publishedAt)).toBeGreaterThanOrEqual(Date.parse(news[1].publishedAt));
  });
  it("searches by title and provides quiz data", async () => {
    expect((await new MockSearchRepository().search("UPI"))[0].title).toBe("How UPI Works");
    expect((await new MockQuizRepository().list())).toHaveLength(8);
    expect((await new MockQuizRepository().getDailyQuiz()).questions).toHaveLength(5);
  });
});
