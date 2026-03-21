using Api.Features.Shared;

namespace Api.Features.Products.Queries.GetProducts;

public record GetProductsQueryResult(IEnumerable<Product> Products, int TotalCount, int PageNumber, int PageSize);
