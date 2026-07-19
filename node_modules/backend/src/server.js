import express from 'express';
import cors from 'cors';
import { reviewCode } from '@reviewer-agent/shared';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/review', (req, res) => {
  const { oldCode, newCode } = req.body || {};
  const result = reviewCode({ oldCode, newCode });
  res.json(result);
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Reviewer API listening on port ${port}`);
});
