var express = require("express");
var router = express.Router();
let { dataRole, dataUser } = require("../utils/data");
let { GenID } = require("../utils/idHandler");

/* GET all users */
router.get("/", function (req, res, next) {
  let result = dataUser.filter(function (e) {
    return !e.isDeleted;
  });
  res.send(result);
});

/* GET user by username */
router.get("/:username", function (req, res, next) {
  let username = req.params.username;
  let result = dataUser.filter(function (e) {
    return e.username == username && !e.isDeleted;
  });
  if (result.length) {
    res.send(result[0]);
  } else {
    res.status(404).send({
      message: "USERNAME NOT FOUND",
    });
  }
});

/* CREATE new user */
router.post("/", function (req, res) {
  // Check if role exists
  let roleExists = dataRole.filter(function (e) {
    return e.id == req.body.role && !e.isDeleted;
  });
  if (!roleExists.length) {
    res.status(404).send({
      message: "ROLE NOT FOUND",
    });
    return;
  }

  // Check if username already exists
  let userExists = dataUser.filter(function (e) {
    return e.username == req.body.username;
  });
  if (userExists.length) {
    res.status(400).send({
      message: "USERNAME ALREADY EXISTS",
    });
    return;
  }

  let role = roleExists[0];
  let newUser = {
    username: req.body.username,
    password: req.body.password,
    email: req.body.email,
    fullName: req.body.fullName,
    avatarUrl: req.body.avatarUrl || "https://i.sstatic.net/l60Hf.png",
    status: req.body.status !== undefined ? req.body.status : true,
    loginCount: 0,
    role: {
      id: role.id,
      name: role.name,
      description: role.description,
    },
    creationAt: new Date(Date.now()),
    updatedAt: new Date(Date.now()),
  };
  dataUser.push(newUser);
  res.send(newUser);
});

/* UPDATE user by username */
router.put("/:username", function (req, res) {
  let username = req.params.username;
  let result = dataUser.filter(function (e) {
    return e.username == username && !e.isDeleted;
  });
  if (result.length) {
    result = result[0];

    // If updating role, check if new role exists
    if (req.body.role) {
      let roleExists = dataRole.filter(function (e) {
        return e.id == req.body.role && !e.isDeleted;
      });
      if (!roleExists.length) {
        res.status(404).send({
          message: "ROLE NOT FOUND",
        });
        return;
      }
      let role = roleExists[0];
      result.role = {
        id: role.id,
        name: role.name,
        description: role.description,
      };
    }

    let keys = Object.keys(req.body);
    for (const key of keys) {
      if (key !== "role" && result[key]) {
        result[key] = req.body[key];
      }
    }
    result.updatedAt = new Date(Date.now());
    res.send(result);
  } else {
    res.status(404).send({
      message: "USERNAME NOT FOUND",
    });
  }
});

/* DELETE user by username (soft delete) */
router.delete("/:username", function (req, res) {
  let username = req.params.username;
  let result = dataUser.filter(function (e) {
    return e.username == username && !e.isDeleted;
  });
  if (result.length) {
    result = result[0];
    result.isDeleted = true;
    result.updatedAt = new Date(Date.now());
    res.send(result);
  } else {
    res.status(404).send({
      message: "USERNAME NOT FOUND",
    });
  }
});

module.exports = router;
