using Api.Features.Products.Queries.GetProducts;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Features.Products.Queries;

[ApiController]
[Route("api/products")]
public class ProductsQueryController(ISender sender) : ControllerBase
{
    [HttpGet]
    public async Task<GetProductsQueryResult> GetProducts()
    {
        return await sender.Send(new GetProductsQuery());
    }
}
