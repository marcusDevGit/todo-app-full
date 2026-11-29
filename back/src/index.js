import app from "./app.js";
import { CheckReminders } from "./jobs/reminderJob.js";

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on Port ${PORT}`);
});

const reminderInterval = setInterval(async () => {
  try {
    await CheckReminders();
  } catch (error) {
    console.error("Erro ao verificar lembretes:", error.message);
  }
}, 60_000);

reminderInterval.unref();
