import { prismaClient } from "../src/application/database.js"
import bcrypt from 'bcrypt';

export const createTestUser = async () => {
  await prismaClient.user.create({
    data: {
      username: "test",
      name: "test",
      token: "test",
      password: await bcrypt.hash("test", 10)
    }
  });
};

export const removeTestUser = async () => {
  await prismaClient.user.deleteMany({
    where: {
      username: "test"
    }
  });
};

export const getTestUser = async () => {
  return prismaClient.user.findUnique({
    where: {
      username: "test",
    }
  });
};

export const createTestContact = async () => {
  return prismaClient.contact.create({
    data: {
      first_name: "test contact",
      last_name: "test contact",
      email: "test@test.com",
      phone: "082212345678",
      username: "test",
    }
  })
};

export const createManyTestContacts = async () => {
  for (let i = 0; i < 15; i++) {
    await prismaClient.contact.create({
      data: {
        username: `test`,
        first_name: `test ${i}`,
        last_name: `test ${i}`,
        email: `test${i}@pzn.com`,
        phone: `080900000${i}`
      }
    })
  }
}

export const getTestContact = async () => {
  return prismaClient.contact.findFirst({
    where: { username: "test" }
  });
};

export const removeTestAllContact = async () => {
  return prismaClient.contact.deleteMany({ where: { username: "test" } });
};

export const removeAllTestAddresses = async () => {
  await prismaClient.address.deleteMany({
    where: {
      contacts: {
        username: "test"
      }
    }
  });
};

export const createTestAddress = async () => {
  const contact = await getTestContact();
  await prismaClient.address.create({
    data: {
      contact_id: contact.id,
      street: "jalan test",
      city: 'kota test',
      province: 'provinsi test',
      country: 'indonesia',
      postal_code: '234234'
    }
  })
};

export const getTestAddress = async () => {
  return prismaClient.address.findFirst({
    where: {
      contacts: {
        username: "test"
      }
    }
  })
};

