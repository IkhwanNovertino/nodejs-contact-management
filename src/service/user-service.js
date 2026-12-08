import { prismaClient } from "../application/database.js";
import { ResponseError } from "../error/response-error.js";
import { validate } from "../validation/validation.js"
import { getUserValidation, loginUserValidation, registerUserValidation, updateUserValidation } from "../validation/user-validation.js"
import bcrypt, { compare } from 'bcrypt';
import { v4 as uuid } from 'uuid';

const register = async (request) => {
  const user = validate(registerUserValidation, request);

  // check username exist
  const countUser = await prismaClient.user.count({
    where: {
      username: user.username
    }
  });

  if (countUser > 0) throw new ResponseError(400, "username already exist");

  // hashing password
  user.password = await bcrypt.hash(user.password, 10);

  return prismaClient.user.create({
    data: user,
    select: {
      username: true,
      name: true,
    }
  });
};

const login = async (request) => {
  const loginValidation = await validate(loginUserValidation, request);

  const user = await prismaClient.user.findUnique({
    where: {
      username: loginValidation.username
    },
    select: {
      username: true,
      password: true
    }
  });

  if (!user) throw new ResponseError(400, "username or password wrong");

  const isPasswordValid = await compare(loginValidation.password, user.password);

  if (!isPasswordValid) throw new ResponseError(400, "username or password wrong");

  const token = uuid().toString();

  return prismaClient.user.update({
    data: {
      token: token
    },
    where: {
      username: user.username
    },
    select: {
      token: true
    }
  })
};

const get = async (username) => {
  username = validate(getUserValidation, username);

  const user = await prismaClient.user.findUnique({
    where: {
      username: username
    },
    select: {
      username: true,
      name: true
    }
  });

  if (!user) throw new ResponseError(404, "user is not found");

  return user;
};

const update = async (request) => {
  const user = validate(updateUserValidation, request);

  const totalUserInDB = await prismaClient.user.count({
    where: {
      username: user.username,
    }
  });

  if (totalUserInDB !== 1) throw new ResponseError("404", 'user is not found');

  const data = {};

  if (user.name) {
    data.name = user.name;
  };
  if (user.password) {
    data.password = await bcrypt.hash(user.password, 10);
  }

  return prismaClient.user.update({
    where: {
      username: user.username,
    },
    data: data,
    select: {
      username: true,
      name: true,
    }
  })
};

const logout = async (username) => {
  username = validate(getUserValidation, username);

  const user = await prismaClient.user.findUnique({
    where: {
      username: username
    }
  });

  if (!user) throw new ResponseError(404, "user is not found");

  return prismaClient.user.update({
    where: {
      username: username,
    },
    data: {
      token: null,
    },
    select: {
      username: true,
    },
  });
};

export default { register, login, get, update, logout };