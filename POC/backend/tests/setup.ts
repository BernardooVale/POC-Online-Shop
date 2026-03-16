import { initDatabase } from "../src/bd/init";

beforeAll(() => {
  initDatabase();
});
