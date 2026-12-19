using Microsoft.AspNetCore.Http;
using System.Security.Cryptography;

namespace NutriPlan.Services
{
    /// <summary>
    /// Сервис идентификации посетителей без регистрации.
    /// </summary>
    public class VisitorService
    {
        private const string CookieName = "nutriplan_visitor";

        public string GetOwnerKey(HttpContext context)
        {
            var token = context.Request.Cookies[CookieName];

            if (string.IsNullOrEmpty(token) ||
                token.Length != 64 ||
                !token.All(Uri.IsHexDigit))
            {
                token = Convert.ToHexString(
                    RandomNumberGenerator.GetBytes(32));

                context.Response.Cookies.Append(
                    CookieName,
                    token,
                    new CookieOptions
                    {
                        HttpOnly = true,
                        Secure = true,
                        SameSite = SameSiteMode.Strict,
                        MaxAge = TimeSpan.FromDays(365),
                        IsEssential = true,
                        Path = "/"
                    });
            }

            return Convert.ToHexString(
                SHA256.HashData(Convert.FromHexString(token)));
        }
    }
}