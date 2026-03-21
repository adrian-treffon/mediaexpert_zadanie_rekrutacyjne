using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Shared;

public interface IProductRepository
{
    void Add(Product product);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task<(IEnumerable<Product> Items, int TotalCount)> GetAllPaged(int pageNumber, int pageSize, CancellationToken cancellationToken = default);

}

public class ProductRepository(DatabaseContext context) : IProductRepository
{
    public void Add(Product product)
    {
        context.Products.Add(product);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<(IEnumerable<Product> Items, int TotalCount)> GetAllPaged(int pageNumber, int pageSize, CancellationToken cancellationToken = default)
    {
        var query = context.Products.AsNoTracking();

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(p => p.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }
}
