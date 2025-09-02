const chai = require("chai");
const chaiHttp = require("chai-http");
const server = require("../server");
const thread = require("../models/thread");
const assert = chai.assert;

chai.use(chaiHttp);

suite("Functional Tests", function () {
    let testThreadId;
    let testReplyId;

    test("Creating a new thread: POST request to /api/threads/{board}", (done) => {
        chai.request(server)
            .post("/api/threads/test")
            .send({ text: "test thread", delete_password: "pass" })
            .end((err, res) => {
                assert.equal(res.status, 200);
                done();
            });
    });

    test("Viewing the 10 most recent threads with 3 replies each: GET request to /api/threads/{board}", (done) => {
        chai.request(server)
            .get("/api/threads/test")
            .end((err, res) => {
                assert.isArray(res.body);
                testThreadId = res.body[0]._id;
                done();
            });
    });

    test("Deleting a thread with the incorrect password: DELETE request to /api/threads/{board} with an invalid delete_password", (done) => {
        chai.request(server)
            .delete("/api/threads/test")
            .send({ thread_id: testThreadId, delete_password: "wrongpass" })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "incorrect password");
                done();
            });
    });



    test("Reporting a thread: PUT request to /api/threads/{board}", (done) => {
        chai.request(server)
            .put("/api/threads/test")
            .send({ thread_id: testThreadId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "reported");
                done();
            });
    });
    test("Creating a new reply: POST request to /api/replies/{board}", (done) => {
        chai.request(server)
            .post("/api/replies/test")
            .send({ text: "reply text", delete_password: "pass", thread_id: testThreadId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.property(res.body, "reply_id");
                testReplyId = res.body.reply_id;
                done();
            });
    });
    test("Viewing a single thread with all replies: GET request to /api/replies/{board}", (done) => {
        chai.request(server)
            .get("/api/replies/test")
            .query({ thread_id: testThreadId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.isObject(res.body);
                assert.property(res.body, "_id");
                assert.property(res.body, "text");
                assert.property(res.body, "created_on");
                assert.property(res.body, "replies");
                assert.isArray(res.body.replies);

                assert.notProperty(res.body, "delete_password");
                assert.notProperty(res.body, "reported");

                done();
            });
    });
    test("Reporting a reply: PUT request to /api/replies/{board}", (done) => {
        chai.request(server)
            .put("/api/replies/test")
            .send({ thread_id: testThreadId, reply_id: testReplyId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "reported");

                done();
            });
    });
    test("Deleting a reply with the incorrect password: DELETE request to /api/replies/{board} with an invalid delete_password", (done) => {
        chai.request(server)
            .delete("/api/replies/test")
            .send({ thread_id: testThreadId, delete_password: "wrongPass", reply_id: testReplyId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "incorrect password");

                done();
            });
    });
    test("Deleting a reply with the correct password: DELETE request to /api/replies/{board} with a valid delete_password", (done) => {
        chai.request(server)
            .delete("/api/replies/test")
            .send({ thread_id: testThreadId, delete_password: "pass", reply_id: testReplyId })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "success");

                done();
            });
    });
    test("Deleting a thread with the correct password: DELETE request to /api/threads/{board} with a valid delete_password", (done) => {
        chai.request(server)
            .delete("/api/threads/test")
            .send({ thread_id: testThreadId, delete_password: "pass" })
            .end((err, res) => {
                assert.equal(res.status, 200);
                assert.equal(res.text, "success");
                done();
            });
    });


});
