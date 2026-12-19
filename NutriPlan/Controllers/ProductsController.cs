using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using NutriPlan.Models;
using NutriPlan.Services;

namespace NutriPlan.Controllers
{
    /// <summary>
    /// Поиск продуктов через Open Food Facts и кеш PostgreSQL.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly OpenFoodFactsService _service;
        private readonly ProductCacheService _cacheService;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(
            OpenFoodFactsService service,
            ProductCacheService cacheService,
            ILogger<ProductsController> logger)
        {
            _service = service;
            _cacheService = cacheService;
            _logger = logger;
        }

        /// <summary>
        /// Поиск продуктов по названию.
        /// </summary>
        /// <remarks>
        /// Получает продукты из Open Food Facts,
        /// сохраняет их в PostgreSQL и использует кеш
        /// при недоступности внешнего API.
        /// </remarks>
        /// <param name="query">Название продукта.</param>
        /// <param name="cancellationToken">Токен отмены запроса.</param>
        /// <response code="200">Список найденных продуктов.</response>
        /// <response code="400">Некорректный запрос.</response>
        /// <response code="502">Ошибка внешнего API.</response>
        /// <response code="504">Превышено время ожидания.</response>
        [HttpGet("search")]
        [ProducesResponseType(typeof(List<ExternalProduct>), 200)]
        [ProducesResponseType(400)]
        [ProducesResponseType(502)]
        [ProducesResponseType(504)]
        public async Task<ActionResult<List<ExternalProduct>>> Search(
            [FromQuery] string query,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(query) ||
                query.Trim().Length < 2 ||
                query.Trim().Length > 100)
            {
                return BadRequest(new ProblemDetails
                {
                    Title = "Некорректный поисковый запрос",
                    Detail = "Введите от 2 до 100 символов.",
                    Status = 400
                });
            }

            try
            {
                var products = await _service.SearchProductsAsync(
                    query.Trim(), cancellationToken);

                // Сохранение полученных продуктов в БД
                try
                {
                    await _cacheService.SaveAsync(
                        products, cancellationToken);
                }
                catch (Exception ex)
                    when (!cancellationToken.IsCancellationRequested)
                {
                    _logger.LogWarning(
                        ex, "Не удалось обновить кеш продуктов.");
                }

                Response.Headers["X-NutriPlan-Source"] = "external";

                return Ok(products);
            }
            catch (HttpRequestException)
            {
                return await GetCachedOrErrorAsync(
                    query,
                    502,
                    "Ошибка внешнего API",
                    "Не удалось получить данные из Open Food Facts.",
                    cancellationToken);
            }
            catch (OperationCanceledException)
                when (!cancellationToken.IsCancellationRequested)
            {
                return await GetCachedOrErrorAsync(
                    query,
                    504,
                    "Превышено время ожидания",
                    "Внешний сервис не ответил вовремя.",
                    cancellationToken);
            }
            catch (JsonException)
            {
                return await GetCachedOrErrorAsync(
                    query,
                    502,
                    "Ошибка обработки данных",
                    "Внешний сервис вернул некорректный JSON.",
                    cancellationToken);
            }
        }

        // Получение продуктов из кеша при ошибке API
        private async Task<ActionResult<List<ExternalProduct>>>
            GetCachedOrErrorAsync(
                string query,
                int statusCode,
                string title,
                string detail,
                CancellationToken cancellationToken)
        {
            try
            {
                var cachedProducts = await _cacheService.SearchAsync(
                    query, cancellationToken);

                if (cachedProducts.Count > 0)
                {
                    Response.Headers["X-NutriPlan-Source"] = "cache";

                    return Ok(cachedProducts);
                }
            }
            catch (Exception ex)
                when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogWarning(
                    ex, "Не удалось получить продукты из кеша.");
            }

            return StatusCode(statusCode, new ProblemDetails
            {
                Title = title,
                Detail = detail,
                Status = statusCode
            });
        }
    }
}