import supertest from "supertest";
import { web } from "../src/application/web";
import { createManyTestContacts, createTestContact, createTestUser, getTestContact, removeTestAllContact, removeTestUser } from "./test-utils.js";

describe('POST /api/contacts', () => {
    beforeEach(async () => {
        await createTestUser();
    });

    afterEach(async () => {
        await removeTestAllContact();
        await removeTestUser();
    });

    it('should can create contact', async () => {
        const result = await supertest(web)
            .post("/api/contacts")
            .set('Authorization', 'test')
            .send({
                first_name: "Jhon",
                last_name: "Doe",
                email: "Jhone@example.com",
                phone: "3232324121"
            });

        expect(result.status).toBe(200);
        expect(result.body.data.id).toBeDefined();
        expect(result.body.data.first_name).toBe("Jhon");
        expect(result.body.data.last_name).toBe("Doe");
        expect(result.body.data.email).toBe("Jhone@example.com");
        expect(result.body.data.phone).toBe("3232324121");
    });

    it('should reject if data is invalid', async () => {
        const result = await supertest(web)
            .post("/api/contacts")
            .set('Authorization', 'test')
            .send({
                first_name: "",
                last_name: "Doe",
                email: "Jhone@example.com",
                phone: "3232324121345678900987"
            });

        expect(result.status).toBe(400);
        expect(result.body.errors).toBeDefined();
    });
});

describe('GET /api/contacts/:contactId', () => {
    beforeEach(async () => {
        await createTestUser();
        await createTestContact();
    });

    afterEach(async () => {
        await removeTestAllContact();
        await removeTestUser();
    });

    it('should can get contact by Id', async () => {
        const contact = await getTestContact();
        const result = await supertest(web)
            .get(`/api/contacts/${contact.id}`)
            .set('Authorization', 'test')

        expect(result.status).toBe(200);
        expect(result.body.data.id).toBe(contact.id);
        expect(result.body.data.first_name).toBe(contact.first_name);
        expect(result.body.data.last_name).toBe(contact.last_name);
        expect(result.body.data.email).toBe(contact.email);
        expect(result.body.data.phone).toBe(contact.phone);
    });

    it('should reject if contactId not found', async () => {
        const contact = await getTestContact();
        const result = await supertest(web)
            .get(`/api/contacts/${contact.id + 1}`)
            .set('Authorization', 'test')

        expect(result.status).toBe(404);
    });
});

describe('PUT /api/contacts/:contactId', () => {
    beforeEach(async () => {
        await createTestUser();
        await createTestContact();
    });

    afterEach(async () => {
        await removeTestAllContact();
        await removeTestUser();
    });

    it('should can update existing contact', async () => {
        const contact = await getTestContact();
        const result = await supertest(web)
            .put(`/api/contacts/${contact.id}`)
            .set('Authorization', 'test')
            .send({
                first_name: "Jhon",
                last_name: "Doe",
                email: "Jhone@example.com",
                phone: "3232324121"
            });

        expect(result.status).toBe(200);
        expect(result.body.data.id).toBe(contact.id);
        expect(result.body.data.first_name).toBe("Jhon");
        expect(result.body.data.last_name).toBe("Doe");
        expect(result.body.data.email).toBe("Jhone@example.com");
        expect(result.body.data.phone).toBe("3232324121");
    });

    it('should reject if request is invalid', async () => {
        const testContact = await getTestContact();

        const result = await supertest(web)
            .put('/api/contacts/' + testContact.id)
            .set('Authorization', 'test')
            .send({
                first_name: "",
                last_name: "",
                email: "ikhwan",
                phone: ""
            });

        expect(result.status).toBe(400);
    });

    it('should reject if contact is not found', async () => {
        const testContact = await getTestContact();

        const result = await supertest(web)
            .put('/api/contacts/' + (testContact.id + 1))
            .set('Authorization', 'test')
            .send({
                first_name: "Ikhwan",
                last_name: "Ikhwani",
                email: "ikhwan@ikhwani.com",
                phone: "09999999"
            });

        expect(result.status).toBe(404);
    });
});

describe('DELETE /api/contacts/:contactId', () => {
    beforeEach(async () => {
        await createTestUser();
        await createTestContact();
    });

    afterEach(async () => {
        await removeTestAllContact();
        await removeTestUser();
    });

    it('should can delete contact', async () => {
        let testContact = await getTestContact();
        const result = await supertest(web)
            .delete('/api/contacts/' + testContact.id)
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data).toBe("OK");

        testContact = await getTestContact();
        expect(testContact).toBeNull();
    });

    it('should reject if contact is not found', async () => {
        let testContact = await getTestContact();
        const result = await supertest(web)
            .delete('/api/contacts/' + (testContact.id + 1))
            .set('Authorization', 'test');

        expect(result.status).toBe(404);
    });
});

describe('GET /api/contacts', function () {
    beforeEach(async () => {
        await createTestUser();
        await createManyTestContacts();
    })

    afterEach(async () => {
        await removeTestAllContact();
        await removeTestUser();
    })

    it('should can search without parameter', async () => {
        const result = await supertest(web)
            .get('/api/contacts')
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data.length).toBe(10);
        expect(result.body.paging.page).toBe(1);
        expect(result.body.paging.total_page).toBe(2);
        expect(result.body.paging.total_item).toBe(15);
    });

    it('should can search to page 2', async () => {
        const result = await supertest(web)
            .get('/api/contacts')
            .query({
                page: 2
            })
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data.length).toBe(5);
        expect(result.body.paging.page).toBe(2);
        expect(result.body.paging.total_page).toBe(2);
        expect(result.body.paging.total_item).toBe(15);
    });

    it('should can search using name', async () => {
        const result = await supertest(web)
            .get('/api/contacts')
            .query({
                name: "test 1"
            })
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data.length).toBe(6);
        expect(result.body.paging.page).toBe(1);
        expect(result.body.paging.total_page).toBe(1);
        expect(result.body.paging.total_item).toBe(6);
    });

    it('should can search using email', async () => {
        const result = await supertest(web)
            .get('/api/contacts')
            .query({
                email: "test1"
            })
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data.length).toBe(6);
        expect(result.body.paging.page).toBe(1);
        expect(result.body.paging.total_page).toBe(1);
        expect(result.body.paging.total_item).toBe(6);
    });

    it('should can search using phone', async () => {
        const result = await supertest(web)
            .get('/api/contacts')
            .query({
                phone: "0809000001"
            })
            .set('Authorization', 'test');

        expect(result.status).toBe(200);
        expect(result.body.data.length).toBe(6);
        expect(result.body.paging.page).toBe(1);
        expect(result.body.paging.total_page).toBe(1);
        expect(result.body.paging.total_item).toBe(6);
    });
});