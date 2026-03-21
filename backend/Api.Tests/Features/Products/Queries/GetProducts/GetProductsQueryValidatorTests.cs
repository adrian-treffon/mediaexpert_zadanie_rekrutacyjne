using Api.Features.Products.Queries.GetProducts;
using Shouldly;

namespace Api.Tests.Features.Products.Queries.GetProducts;

public class GetProductsQueryValidatorTests
{
    private GetProductsQueryValidator _validator = null!;

    [SetUp]
    public void SetUp()
    {
        _validator = new GetProductsQueryValidator();
    }

    [Test]
    public void PageNumber_less_than_1_is_invalid_and_contains_message()
    {
        var query = new GetProductsQuery(PageNumber: 0, PageSize: 10);
        var result = _validator.Validate(query);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("PageNumber must be at least 1.");
    }

    [Test]
    public void PageSize_less_than_1_is_invalid_and_contains_message()
    {
        var query = new GetProductsQuery(PageNumber: 1, PageSize: 0);
        var result = _validator.Validate(query);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("PageSize must be at least 1.");
    }

    [Test]
    public void PageSize_greater_than_max_is_invalid_and_contains_message()
    {
        var query = new GetProductsQuery(PageNumber: 1, PageSize: 101);
        var result = _validator.Validate(query);

        result.IsValid.ShouldBeFalse();
        result.Errors.Select(e => e.ErrorMessage).ShouldContain("PageSize must not exceed 100.");
    }

    [Test]
    public void Valid_custom_page_parameters_are_valid()
    {
        var query = new GetProductsQuery(PageNumber: 2, PageSize: 20);
        var result = _validator.Validate(query);

        result.IsValid.ShouldBeTrue();
    }
}
