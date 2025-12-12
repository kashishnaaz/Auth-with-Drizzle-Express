import { Router } from 'express';
import db from '../db/index.js';
import express from 'express';
import { usersTable,userSessions} from '../db/schema.js';
import { randomBytes, createHmac } from 'crypto';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { ensureAuthenticated } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.patch('/',ensureAuthenticated,async(req,res)=>{
  
  const { name}= req.body;
  await db.update(usersTable).set({name}).where(eq(usersTable.id,user.id));
  return res.json({status:'success'});
})


//return current logged in user
router.get('/', ensureAuthenticated,async (req, res) => {
  return res.json({ user });
});




router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  // 1. Check if user already exists
  const [existingUser] = await db
    .select({
      email: usersTable.email
    })
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (existingUser) {
    return res
      .status(400)
      .json({ error: `user with email ${email} already exists!` });
  }

  // 2. Hash password
  const salt = randomBytes(256).toString('hex');
  const hashedPassword = createHmac('sha256', salt)
    .update(password)
    .digest('hex');

  // 3. Insert user into database
  const [user] = await db
    .insert(usersTable)
    .values({
      name,
      email,
      password: hashedPassword,
      salt,
    })
    .returning({ id: usersTable.id });

  return res
    .status(201)
    .json({ status: 'success', data: { userId: user.id } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // 1. Fetch user by email
  const [existingUser] = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      salt: usersTable.salt,
      password: usersTable.password,
      role: usersTable.role,
      name: usersTable.name,
    })
    .from(usersTable)
    .where((table) => eq(table.email, email));

  // 2. If user does NOT exist
  if (!existingUser) {
    return res
      .status(404)
      .json({ error: `user with email ${email} does not exists!` });
  }

  // 3. Recreate hash using same salt
  const salt = existingUser.salt;
  const existingHash = existingUser.password;

  const newHash = createHmac('sha256', salt)
    .update(password)
    .digest('hex');

  // 4. Compare hashes
  if (newHash !== existingHash) {
    return res.status(400).json({ error: 'Incorrect password!' });
  }

  // 5. User authenticated successfully
  const payload= {
    id: existingUser.id,
    email: existingUser.email,
    name: existingUser.name,
    role: existingUser.role,
  };
  
  const token= jwt.sign(payload,process.env.JWT_SECRET);
  return res.json({ status: 'success', token });

});


export default router;
