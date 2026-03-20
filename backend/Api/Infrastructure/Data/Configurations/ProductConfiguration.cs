using Api.Features.Shared;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Infrastructure.Data.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products", t =>
        {
            t.HasCheckConstraint(
                "CK_Product_Price_GreaterThanOrEqualZero",
                "[Price] >= 0"
            );
        });

        builder.Property(x => x.Code)
              .IsRequired()
              .HasMaxLength(50);

        builder.HasIndex(x => x.Code).IsUnique();

        builder.Property(x => x.Name)
               .IsRequired()
               .HasMaxLength(100);

        builder.Property(x => x.Price)
               .IsRequired()
               .HasPrecision(18, 2);
    }
}
