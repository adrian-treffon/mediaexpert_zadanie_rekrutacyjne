using Api.Features.Shared;
using MediatR;

namespace Api.Features.Products.Queries.GetProducts;

public class GetProductsQueryHandler(IProductRepository productRepository) : IRequestHandler<GetProductsQuery, GetProductsQueryResult>
{
    public async Task<GetProductsQueryResult> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var (items, totalCount) = await productRepository.GetAllPaged(request.PageNumber, request.PageSize, cancellationToken);

        return new GetProductsQueryResult(items, totalCount, request.PageNumber, request.PageSize);
    }
}
