using Api.Features.Shared;
using MediatR;

namespace Api.Features.Products.Queries.GetProducts;

public class GetProductsQueryHandler(IProductRepository productRepository) : IRequestHandler<GetProductsQuery, GetProductsQueryResult>
{
    public async Task<GetProductsQueryResult> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var products = await productRepository.GetAll();

        return new GetProductsQueryResult(products);
    }
}
