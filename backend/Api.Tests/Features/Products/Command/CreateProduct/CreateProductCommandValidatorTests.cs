using Shouldly;
using Api.Features.Products.Command.CreateProduct;

namespace Api.Tests.Features.Products.Command.CreateProduct;

[TestFixture]
public class CreateProductCommandValidatorTests
{
    private CreateProductCommandValidator _validator = null!;

    [SetUp]
    public void SetUp()
    {
        _validator = new CreateProductCommandValidator();
    }

    [Test]
    public void Valid_command_is_valid()
    {
        var command = CreateCommand();
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeTrue();
    }

    [Test]
    public void Missing_code_is_invalid_and_contains_required_message()
    {
        var command = CreateCommand(code: string.Empty);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Code is required.");
    }

    [Test]
    public void Code_too_long_is_invalid_and_contains_max_length_message()
    {
        var longCode = new string('X', 51);
        var command = CreateCommand(code: longCode);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Code must not exceed 50 characters.");
    }

    [Test]
    public void Missing_name_is_invalid_and_contains_required_message()
    {
        var command = CreateCommand(name: string.Empty);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Name is required.");
    }

    [Test]
    public void Name_too_long_is_invalid_and_contains_max_length_message()
    {
        var longName = new string('Y', 101);
        var command = CreateCommand(name: longName);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Name must not exceed 100 characters.");
    }

    [Test]
    public void Negative_price_is_invalid_and_contains_non_negative_message()
    {
        var command = CreateCommand(price: -1m);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Price must be non-negative.");
    }

    [Test]
    public void Price_with_more_than_two_decimal_places_is_invalid_and_contains_decimal_places_message()
    {
        var command = CreateCommand(price: 1.234m);
        var result = _validator.Validate(command);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("Price must have at most 2 decimal places.");
    }

    private static CreateProductCommand CreateCommand(
        string? code = "P001",
        string? name = "Sample product",
        decimal price = 10.00m)
        => new(code ?? string.Empty, name ?? string.Empty, price);
}
