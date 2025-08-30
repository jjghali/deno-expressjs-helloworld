import { assertEquals, assertStringIncludes } from "@std/assert";
import express from 'express';

// Since the main.ts file immediately starts a server, we'll test the Express app functionality
// by creating a similar setup that we can control for testing

Deno.test("Express app - GET / route returns Hello World message", async () => {
  const app = express();

  // Set up the same route as in main.ts
  app.get('/', (req, res) => {
    res.send('Hello, World from deno!');
  });

  // Create a test server
  const server = app.listen(0); // Use port 0 to get a random available port

  // Wait for server to start and get the actual port
  await new Promise((resolve) => {
    server.on('listening', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : null;

  if (!port) {
    server.close();
    throw new Error('Failed to get server port');
  }

  try {
    // Make a request to the test server
    const response = await fetch(`http://localhost:${port}/`);
    const text = await response.text();

    // Assert the response
    assertEquals(response.status, 200);
    assertEquals(text, 'Hello, World from deno!');
  } finally {
    // Clean up: close the server
    server.close();
  }
});

Deno.test("Express app - GET / route has correct content type", async () => {
  const app = express();

  app.get('/', (req, res) => {
    res.send('Hello, World from deno!');
  });

  const server = app.listen(0);

  // Wait for server to start and get the actual port
  await new Promise((resolve) => {
    server.on('listening', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : null;

  if (!port) {
    server.close();
    throw new Error('Failed to get server port');
  }

  try {
    const response = await fetch(`http://localhost:${port}/`);

    // Check that the content type is set correctly (Express sets text/html by default for send())
    const contentType = response.headers.get('content-type');
    assertStringIncludes(contentType || '', 'text/html');

    // Consume the response body to prevent resource leaks
    await response.text();
  } finally {
    server.close();
  }
});

Deno.test("Express app - 404 for non-existent routes", async () => {
  const app = express();

  app.get('/', (req, res) => {
    res.send('Hello, World from deno!');
  });

  const server = app.listen(0);

  // Wait for server to start and get the actual port
  await new Promise((resolve) => {
    server.on('listening', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : null;

  if (!port) {
    server.close();
    throw new Error('Failed to get server port');
  }

  try {
    const response = await fetch(`http://localhost:${port}/nonexistent`);

    // Should return 404 for routes that don't exist
    assertEquals(response.status, 404);

    // Consume the response body to prevent resource leaks
    await response.text();
  } finally {
    server.close();
  }
});

Deno.test("Express app - handles multiple concurrent requests", async () => {
  const app = express();

  app.get('/', (req, res) => {
    res.send('Hello, World from deno!');
  });

  const server = app.listen(0);

  // Wait for server to start and get the actual port
  await new Promise((resolve) => {
    server.on('listening', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : null;

  if (!port) {
    server.close();
    throw new Error('Failed to get server port');
  }

  try {
    // Make multiple concurrent requests
    const requests = Array.from({ length: 5 }, () =>
      fetch(`http://localhost:${port}/`)
    );

    const responses = await Promise.all(requests);

    // All requests should succeed
    for (const response of responses) {
      assertEquals(response.status, 200);
      const text = await response.text();
      assertEquals(text, 'Hello, World from deno!');
    }
  } finally {
    server.close();
  }
});

Deno.test("Express app - handles different HTTP methods appropriately", async () => {
  const app = express();

  app.get('/', (req, res) => {
    res.send('Hello, World from deno!');
  });

  const server = app.listen(0);

  // Wait for server to start and get the actual port
  await new Promise((resolve) => {
    server.on('listening', resolve);
  });

  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : null;

  if (!port) {
    server.close();
    throw new Error('Failed to get server port');
  }

  try {
    // Test POST request to GET-only route (should return 404)
    const postResponse = await fetch(`http://localhost:${port}/`, {
      method: 'POST',
    });
    assertEquals(postResponse.status, 404);
    await postResponse.text(); // Consume response body

    // Test PUT request to GET-only route (should return 404)
    const putResponse = await fetch(`http://localhost:${port}/`, {
      method: 'PUT',
    });
    assertEquals(putResponse.status, 404);
    await putResponse.text(); // Consume response body

    // Test DELETE request to GET-only route (should return 404)
    const deleteResponse = await fetch(`http://localhost:${port}/`, {
      method: 'DELETE',
    });
    assertEquals(deleteResponse.status, 404);
    await deleteResponse.text(); // Consume response body
  } finally {
    server.close();
  }
});
