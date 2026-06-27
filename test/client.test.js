import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createClient, HttpError, MalformedParamsError } from "../dist/index.js";

function createTestServer(handler) 
{
	const server = createServer(handler);

	return new Promise((resolve) => {
		server.listen(0, () => {
			const address = server.address();

			if (!address || typeof address === "string") {
				throw new Error("Invalid server address");
			}

			resolve({
				url: `http://127.0.0.1:${address.port}`,
				close: () =>
				new Promise((resolveClose) => server.close(resolveClose))
			});
		});
	});
}

test("GET returns JSON response", async () =>
{
    const server = await createTestServer((req, res) => {
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({ ok: true, method: req.method }));
    });

    const api = createClient({
      	baseUrl: server.url,
		logging: 'basic'
    });

    const response = await api.get("/test");

    assert.deepEqual(response, {
		ok: true,
		method: "GET"
    });

    await server.close();
});

test("GET sends clean query params", async () => 
{
	const server = await createTestServer((req, res) => {
		const url = new URL(req.url, "http://localhost");

		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({
			pathname: url.pathname,
			search: url.search,
			params: {
				page: url.searchParams.get("page"),
				search: url.searchParams.get("search"),
				available: url.searchParams.get("available"),
				brands: url.searchParams.getAll("brand"),
				emptyArray: url.searchParams.getAll("emptyArray"),
				empty: url.searchParams.get("empty"),
				nullable: url.searchParams.get("nullable")
			}
		}));
	});

	const api = createClient({
		baseUrl: server.url,
		logging: 'detailed'
	});

	try {
		const response = await api.get("/users", {
			query: {
				page: 1,
				search: "Clément test",
				available: true,
				brand: ["Honda", "Yamaha"],
				emptyArray: [],
				empty: undefined,
				nullable: null
			}
		});

		assert.equal(response.pathname, "/users");
		assert.equal(response.params.page, "1");
		assert.equal(response.params.search, "Clément test");
		assert.equal(response.params.available, "true");
		assert.deepEqual(response.params.brands, ["Honda", "Yamaha"]);
		assert.deepEqual(response.params.emptyArray, []);
		assert.equal(response.params.empty, null);
		assert.equal(response.params.nullable, null);

		assert.equal(response.search.includes("brand=Honda"), true);
		assert.equal(response.search.includes("brand=Yamaha"), true);
		assert.equal(response.search.includes("emptyArray="), false);
		assert.equal(response.search.includes("empty="), false);
		assert.equal(response.search.includes("nullable="), false);
	} finally {
		await server.close();
	}
});

test("PUT sends JSON body", async () => 
{
	const server = await createTestServer((req, res) => {
		let body = "";

		req.on("data", (chunk) => {
			body += chunk;
		});

		req.on("end", () => {
			res.setHeader("content-type", "application/json");
			res.end(JSON.stringify({
				method: req.method,
				body: JSON.parse(body)
			}));
		});
	});

	const api = createClient({
		baseUrl: server.url,
		logging: 'full'
	});

	try {
		const response = await api.put("/users/1", {
			json: {
				name: "Clément",
				role: "admin"
			}
		});

		assert.deepEqual(response, {
			method: "PUT",
			body: {
				name: "Clément",
				role: "admin"
			}
		});
	} finally {
		await server.close();
	}
});

test("DELETE sends request", async () => 
{
	const server = await createTestServer((req, res) => {
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({
			ok: true,
			method: req.method,
			url: req.url
		}));
	});

	const api = createClient({
		baseUrl: server.url
	});

	try {
		const response = await api.delete("/users/1");

		assert.deepEqual(response, {
			ok: true,
			method: "DELETE",
			url: "/users/1"
		});
	} finally {
		await server.close();
	}
});

test("PATCH sends JSON body", async () => 
{
	const server = await createTestServer((req, res) => {
		let body = "";

		req.on("data", (chunk) => {
			body += chunk;
		});

		req.on("end", () => {
			res.setHeader("content-type", "application/json");
			res.end(JSON.stringify({
				method: req.method,
				body: JSON.parse(body)
			}));
		});
	});

	const api = createClient({
		baseUrl: server.url
	});

	try {
		const response = await api.patch("/users/1", {
			json: {
				name: "Clément"
			}
		});

		assert.deepEqual(response, {
			method: "PATCH",
			body: {
				name: "Clément"
			}
		});
	} finally {
		await server.close();
	}
});

test("OPTIONS sends request", async () => 
{
	const server = await createTestServer((req, res) => {
		res.setHeader("content-type", "application/json");
		res.setHeader("allow", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
		res.end(JSON.stringify({
			method: req.method,
			allow: res.getHeader("allow")
		}));
	});

	const api = createClient({
		baseUrl: server.url
	});

	try {
		const response = await api.options("/users");

		assert.deepEqual(response, {
			method: "OPTIONS",
			allow: "GET, POST, PUT, PATCH, DELETE, OPTIONS"
		});
	} finally {
		await server.close();
	}
});

test("HEAD sends request without response body", async () => 
{
	const server = await createTestServer((req, res) => {
		res.statusCode = 204;
		res.setHeader("x-test-header", "ok");
		res.end();
	});

	const api = createClient({
		baseUrl: server.url
	});

	try {
		const response = await api.head("/users/1");

		assert.equal(response, undefined);
	} finally {
		await server.close();
	}
});

test("POST sends JSON body", async () => 
{
	const server = await createTestServer((req, res) => {
		let body = "";

		req.on("data", (chunk) => {
			body += chunk;
		});

		req.on("end", () => {
			res.setHeader("content-type", "application/json");
			res.end(body);
		});
	});

	const api = createClient({
		baseUrl: server.url
	});

	const response = await api.post("/users", {
		json: {
			name: "Clément"
		}
	});

	assert.deepEqual(response, {
		name: "Clément"
	});

  	await server.close();
});

test("POST sends FormData body", async () => 
{
	const server = await createTestServer((req, res) => {
		let body = "";

		req.on("data", (chunk) => {
			body += chunk;
		});

		req.on("end", () => {
			res.setHeader("content-type", "application/json");
			res.end(JSON.stringify({
				contentType: req.headers["content-type"],
				containsName: body.includes('name="name"') && body.includes("Clément")
			}));
		});
	});

	const api = createClient({
		baseUrl: server.url
	});
	
	const formData = new FormData();
	formData.append("name", "Clément");

	try {
		const response = await api.post("/users", {
			formdata: formData
		});

		assert.equal(response.containsName, true);
		assert.match(response.contentType, /^multipart\/form-data; boundary=/);
	} finally {
		await server.close();
	}
});

test('throws MalformedParamsError when both json and formdata are provided', async () => {
	const server = await createTestServer((req, res) => {
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({ ok: true }));
	});

	const api = createClient({
		baseUrl: server.url
	});

	const formData = new FormData();
	formData.append("name", "Clément");

	await assert.rejects(
		() => api.post("/users", {
			json: { name: "Clément" },
			formdata: formData
		}),
		(error) => {
			assert.ok(error instanceof MalformedParamsError);
			return true;
		}
	);

	await server.close();
});

test("throws HttpError on non-2xx response", async () => 
{
	const server = await createTestServer((req, res) => {
		res.statusCode = 404;
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({ message: "Not found" }));
	});

	const api = createClient({
		baseUrl: server.url,
		logging: 'full'
	});

	await assert.rejects(
		() => api.get("/missing"),
		(error) => {
			assert.ok(error instanceof HttpError);
			assert.equal(error.status, 404);
			assert.deepEqual(error.body, { message: "Not found" });

			return true;
		}
	);

  	await server.close();
});

test("throws HttpError on non-5xx response", async () => 
{
	const server = await createTestServer((req, res) => {
		res.statusCode = 500;
		res.setHeader("content-type", "application/json");
		res.end(JSON.stringify({ message: "Internal Server Error" }));
	});

	const api = createClient({
		baseUrl: server.url
	});

	await assert.rejects(
		() => api.get("/missing"),
		(error) => {
			assert.ok(error instanceof HttpError);
			assert.equal(error.status, 500);
			assert.deepEqual(error.body, { message: "Internal Server Error" });

			return true;
		}
	);

  	await server.close();
});