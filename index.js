import 'dotenv/config.js';
import express from 'express';
import userRouter from './routes/user.routes.js';
import adminRouter from './routes/admin.routes.js';
import jwt from 'jsonwebtoken';
import { authenticationMiddleware } from './middlewares/auth.middleware.js';


const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json()); // 👈 yeh add karo

app.use(authenticationMiddleware);
    

app.get('/', (req, res) => {
  return res.json({ status: 'Server is up and running' });
});

app.use('/users', userRouter);
app.use('/admin', adminRouter);

app.listen(PORT, () => console.log(`Server is running on PORT: ${PORT}`));
