using System.Net;
using System.Net.Http.Json;
using Api.Features.Products.Command.CreateProduct;
using Api.Infrastructure.Data;
using Api.Integration.Tests.Framework;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;

namespace Api.Integration.Tests.Features.Products.Command.CreateProduct;

[TestFixture]
public class CreateProductCommandHandlerTests
{
    private CustomWebApplicationFactory<Program> _factory;
    private HttpClient _client;

    private IServiceScope _scope;
    private DatabaseContext _db;

    [OneTimeSetUp]
    public void OneTimeSetup()
    {
        _factory = new CustomWebApplicationFactory<Program>();
        _client = _factory.CreateClient();
    }

    [OneTimeTearDown]
    public void OneTimeTearDown()
    {
        _client?.Dispose();
        _factory?.Dispose();
    }

    [SetUp]
    public async Task Setup()
    {
        _scope = _factory.Services.CreateScope();
        _db = _scope.ServiceProvider.GetRequiredService<DatabaseContext>();

        await DatabaseHelper.ResetDatabaseAsync(_db);
    }

    [TearDown]
    public void TearDown()
    {
        _db?.Dispose();
        _scope?.Dispose();
    }

    [Test]
    public async Task CreateProduct_ShouldAddProductToDatabase()
    {
        // Arrange
        var command = new CreateProductCommand(
            Code: "TEST01",
            Name: "Test Product",
            Price: 12.34m
        );

        // Act
        var response = await _client.PostAsJsonAsync("/ProductsCommand", command);

        // Assert - HTTP
        response.StatusCode.ShouldBe(HttpStatusCode.OK);

        // Assert - DB
        var product = await _db.Products
            .FirstOrDefaultAsync(p => p.Code == "TEST01");

        product.ShouldNotBeNull();
        product.Name.ShouldBe("Test Product");
        product.Price.ShouldBe(12.34m);
    }

    [Test]
    public async Task CreateProduct_ShouldFail_WhenCodeIsEmpty()
    {
        // Arrange
        var command = new CreateProductCommand(
            Code: "",
            Name: "Test Product",
            Price: 12.34m
        );

        // Act
        var response = await _client.PostAsJsonAsync("/ProductsCommand", command);

        // Assert
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);

        var products = await _db.Products.ToListAsync();
        products.ShouldBeEmpty();
    }
}