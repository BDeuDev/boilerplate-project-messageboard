"use strict";
const Thread = require("../models/thread");

module.exports = function (app) {
  app.post("/api/threads/:board", async (req, res) => {
    const { text, delete_password } = req.body;
    const board = req.params.board;

    const thread = new Thread({ board, text, delete_password });
    await thread.save();

    res.json({ success: true, _id: thread._id });
  });


  app.get("/api/threads/:board", async (req, res) => {
    const board = req.params.board;
    const threads = await Thread.find({ board })
      .sort({ bumped_on: -1 })
      .limit(10)
      .lean();

    threads.forEach((t) => {
      t.replies = t.replies.slice(-3);
      delete t.delete_password;
      delete t.reported;
      t.replies.forEach((r) => {
        delete r.delete_password;
        delete r.reported;
      });
    });

    res.json(threads);
  });

  app.delete("/api/threads/:board", async (req, res) => {
    const { thread_id, delete_password } = req.body;
    const thread = await Thread.findById(thread_id);

    if (!thread) return res.send("thread not found");
    if (thread.delete_password !== delete_password) return res.send("incorrect password");

    await Thread.findByIdAndDelete(thread_id);
    res.send("success");
  });

  app.put("/api/threads/:board", async (req, res) => {
    const { thread_id } = req.body;
    await Thread.findByIdAndUpdate(thread_id, { reported: true });
    res.send("reported");
  });

app.post("/api/replies/:board", async (req, res) => {
  const { text, delete_password, thread_id } = req.body;

  const thread = await Thread.findById(thread_id);
  if (!thread) return res.send("thread not found");

  // Crear reply como subdocumento
  const reply = {
    text,
    delete_password,
    created_on: new Date()
  };

  thread.replies.push(reply);
  thread.bumped_on = new Date();
  await thread.save();

  const newReply = thread.replies[thread.replies.length - 1];

  res.json({ success: true, reply_id: newReply._id });
});


  app.get("/api/replies/:board", async (req, res) => {
    const { thread_id } = req.query;
    const thread = await Thread.findById(thread_id).lean();

    if (!thread) return res.send("thread not found");

    delete thread.delete_password;
    delete thread.reported;
    thread.replies.forEach((r) => {
      delete r.delete_password;
      delete r.reported;
    });

    res.json(thread);
  });

  app.delete("/api/replies/:board", async (req, res) => {
    const { thread_id, reply_id, delete_password } = req.body;
    const thread = await Thread.findById(thread_id);

    if (!thread) return res.send("thread not found");

    const reply = thread.replies.id(reply_id);
    if (!reply) return res.send("reply not found");
    if (reply.delete_password !== delete_password) return res.send("incorrect password");

    reply.text = "[deleted]";
    await thread.save();
    res.send("success");
  });

  app.put("/api/replies/:board", async (req, res) => {
    const { thread_id, reply_id } = req.body;
    const thread = await Thread.findById(thread_id);

    if (!thread) return res.send("thread not found");

    const reply = thread.replies.id(reply_id);
    if (!reply) return res.send("reply not found");

    reply.reported = true;
    await thread.save();
    res.send("reported");
  });
};
