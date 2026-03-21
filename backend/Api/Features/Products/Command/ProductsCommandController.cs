using Api.Features.Products.Command.CreateProduct;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Features.Products.Command;

[ApiController]
[Route("api/products")]
public class ProductsCommandController(ISender sender) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductCommand command, CancellationToken cancellationToken = default)
    {
        var id = await sender.Send(command, cancellationToken);
        return Created($"/api/products/{id}", null);
    }
}
