using MediatR;

namespace Api.Features.Products.Queries.GetProducts;

public record GetProductsQuery : IRequest<GetProductsQueryResult>;
