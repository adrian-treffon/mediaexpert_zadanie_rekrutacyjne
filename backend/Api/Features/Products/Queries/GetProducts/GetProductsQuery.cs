using MediatR;

namespace Api.Features.Products.Queries.GetProducts;

public record GetProductsQuery(int PageNumber, int PageSize) : IRequest<GetProductsQueryResult>;
