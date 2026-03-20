using Api.Features.Shared;
using MediatR;

namespace Api.Features.Products.Command.CreateProduct;

public class CreateProductCommandHandler(IProductRepository productRepository) : IRequestHandler<CreateProductCommand>
{
    public async Task Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = new Product()
        {
            Code = request.Code,
            Name = request.Name,
            Price = request.Price
        };

        productRepository.Add(product);
        await productRepository.SaveChangesAsync();
    }
}
