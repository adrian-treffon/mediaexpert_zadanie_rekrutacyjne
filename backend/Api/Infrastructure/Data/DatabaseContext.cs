using Api.Features.Shared;
using Microsoft.EntityFrameworkCore;

namespace Api.Infrastructure.Data;

public class DatabaseContext : DbContext
{
    public DatabaseContext(DbContextOptions<DatabaseContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(DatabaseContext).Assembly,
            p => p.Namespace != null && p.Namespace.StartsWith($"{typeof(DatabaseContext).Namespace}.Configurations"));

        base.OnModelCreating(modelBuilder);
    }
}