using Api.Features.Products.Queries.GetProducts;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Features.Products.Queries;

[ApiController]
[Route("api/products")]
public class ProductsQueryController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<GetProductsQueryResult> GetProducts([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var query = new GetProductsQuery(pageNumber, pageSize);
        return await sender.Send(query, cancellationToken);
    }
}
