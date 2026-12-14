const request = require('supertest');
const { mqttHandler } = require('@guscarljer/densix-dependencies');
const app = require('../main');

jest.mock('@guscarljer/densix-dependencies', () => ({
    mqttHandler: {
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        patch: jest.fn(),
        remove: jest.fn(),
    }
}));

describe('Gateway Tests', () => {
    const mockUserID = 'mockUser';
    const mockResponse = { status: 200, body: { key: mockUserID }, message: 'success' };

    test('GET request in mqttHandler', async () => {

        mqttHandler.get.mockResolvedValue(mockResponse);
        const res = await request(app)
            .get('/v1/resource')

        expect(mqttHandler.get).toHaveBeenCalledWith('/v1/resource', null);
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ data: mockResponse.body, message: mockResponse.message });
    });

    test('POST request in mqttHandler', async () => {
        const mockPostBody = { key: 'value' };
        mqttHandler.post.mockResolvedValue(mockResponse);

        const res = await request(app)
            .post('/v1/resource')
            .send(mockPostBody)
    
        expect(mqttHandler.post).toHaveBeenCalledWith('/v1/resource', mockPostBody);
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ data: mockResponse.body, message: mockResponse.message });
    });

    test('PUT request in mqttHandler', async () => {
        const mockPutBody = { key: 'updated' };
        mqttHandler.put.mockResolvedValue(mockResponse);

        const res = await request(app)
            .put('/v1/resource')
            .send(mockPutBody); 
    
        expect(mqttHandler.put).toHaveBeenCalledWith('/v1/resource', mockPutBody);
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ data: mockResponse.body, message: mockResponse.message });
    });

    test('PATCH request in mqttHandler', async () => {
        const mockPatchBody = { key: 'patched' };
        mqttHandler.patch.mockResolvedValue(mockResponse);

        const res = await request(app)
            .patch('/v1/resource')
            .set('Cookie', [`jwtToken=mockJwtToken`])
            .send(mockPatchBody);  
    
        expect(mqttHandler.patch).toHaveBeenCalledWith('/v1/resource', mockPatchBody);
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ data: mockResponse.body, message: mockResponse.message });
    });

    test('DELETE request in mqttHandler', async () => {
        mqttHandler.remove.mockResolvedValue(mockResponse);

        const res = await request(app)
            .delete('/v1/resource')
    
        expect(mqttHandler.remove).toHaveBeenCalledWith('/v1/resource');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ data: mockResponse.body, message: mockResponse.message });
    });
});
