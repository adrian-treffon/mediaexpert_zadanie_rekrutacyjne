namespace Api.Features.Shared;

public class Product
{
    public int Id { get; init; }
    public required string Code { get; init; }
    public required string Name { get; init; }
    public decimal Price { get; init; }
}
