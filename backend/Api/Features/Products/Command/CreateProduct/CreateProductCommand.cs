using MediatR;

namespace Api.Features.Products.Command.CreateProduct;

public record CreateProductCommand(string Code, string Name, decimal Price) : IRequest<int>;