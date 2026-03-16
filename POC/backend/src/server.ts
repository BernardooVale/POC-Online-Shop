import app from "./app";
import { initDatabase } from "./bd/init";

initDatabase();

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
