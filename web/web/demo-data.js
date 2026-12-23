// Explicitly illustrative fallback content from the Contexta app's existing mock dataset.
// The UI labels these records as sample content and never sends them to the API.
import categories from '../app/src/data/mock/categories.json'
import knapps from '../app/src/data/mock/knapps.json'
import news from '../app/src/data/mock/news.json'
import quizzes from '../app/src/data/mock/quizzes.json'

export const demoData = {
  categories,
  knapps,
  news,
  quizzes,
}
