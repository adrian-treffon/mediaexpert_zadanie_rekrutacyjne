using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Integration.Tests.Framework;

public static class DatabaseHelper
{
    public static async Task ResetDatabaseAsync(DatabaseContext db)
    {
        await db.Database.ExecuteSqlRawAsync("DELETE FROM Products");
        await db.SaveChangesAsync();
    }
}
