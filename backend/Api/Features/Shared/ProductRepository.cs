using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Shared;

public interface IProductRepository
{
    void Add(Product product);
    Task<IEnumerable<Product>> GetAll();
    Task SaveChangesAsync();
}

public class ProductRepository(DatabaseContext context) : IProductRepository
{
    public void Add(Product product)
    {
        context.Products.Add(product);
    }

    public async Task<IEnumerable<Product>> GetAll()
    {
       return await context.Products.ToListAsync();
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
