using Api.Features.Products.Queries.GetProducts;
using Api.Features.Shared;
using Api.Infrastructure.Data;
using Api.Integration.Tests.Framework;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using System.Net;
using System.Net.Http.Json;

namespace Api.Integration.Tests.Features.Products.Queries.GetProducts;

[TestFixture]
public class GetProductsQueryHandlerTests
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
    public async Task GetProducts_ShouldReturnEmptyList_WhenNoProducts()
    {
        // Act
        var response = await _client.GetAsync("/api/products");

        // Assert - HTTP
        response.StatusCode.ShouldBe(HttpStatusCode.OK);

        var result = await response.Content.ReadFromJsonAsync<GetProductsQueryResult>();

        result.ShouldNotBeNull();
        result.Products.ShouldBeEmpty();

        // Pagination metadata
        result.TotalCount.ShouldBe(0);
        result.PageNumber.ShouldBe(1);
        result.PageSize.ShouldBe(10);
    }

    [Test]
    public async Task GetProducts_ShouldReturnProducts_WhenDataExists()
    {
        // Arrange
        _db.Products.AddRange(
            new Product { Code = "A1", Name = "Product A", Price = 10m },
            new Product { Code = "B2", Name = "Product B", Price = 20m }
        );

        await _db.SaveChangesAsync();

        // Act
        var response = await _client.GetAsync("/api/products");

        // Assert - HTTP
        response.StatusCode.ShouldBe(HttpStatusCode.OK);

        var result = await response.Content.ReadFromJsonAsync<GetProductsQueryResult>();

        result.ShouldNotBeNull();
        result.Products.Count().ShouldBe(2);

        result.Products.ShouldContain(p => p.Code == "A1");
        result.Products.ShouldContain(p => p.Code == "B2");

        // Pagination metadata
        result.TotalCount.ShouldBe(2);
        result.PageNumber.ShouldBe(1);
        result.PageSize.ShouldBe(10);
    }

    [Test]
    public async Task GetProducts_Paging_Works_WithQueryParameters()
    {
        // Arrange - add three products so paging is meaningful
        _db.Products.AddRange(
            new Product { Code = "P1", Name = "Product 1", Price = 1m },
            new Product { Code = "P2", Name = "Product 2", Price = 2m },
            new Product { Code = "P3", Name = "Product 3", Price = 3m }
        );

        await _db.SaveChangesAsync();

        // Request page 2 with page size 1 => should return the second product only
        var response = await _client.GetAsync("/api/products?pageNumber=2&pageSize=1");

        response.StatusCode.ShouldBe(HttpStatusCode.OK);

        var result = await response.Content.ReadFromJsonAsync<GetProductsQueryResult>();

        result.ShouldNotBeNull();
        result.Products.Count().ShouldBe(1);

        // Because repository orders by Id, the second inserted product should be returned
        result.Products.First().Code.ShouldBe("P2");

        // Pagination metadata
        result.TotalCount.ShouldBe(3);
        result.PageNumber.ShouldBe(2);
        result.PageSize.ShouldBe(1);
    }
}