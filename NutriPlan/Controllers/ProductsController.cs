
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using NutriPlan.Models;
using NutriPlan.Services;

namespace NutriPlan.Controllers
{
    /// <summary>
    /// Поиск продуктов во внешней базе Open Food Facts.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly OpenFoodFactsService _service;

        public ProductsController(OpenFoodFactsService service)
        {
            _service = service;
        }

        /// <summary>
        /// Поиск продуктов по названию.
        /// </summary>
        /// <param name="query">Название продукта.</param>
        /// <param name="cancellationToken">Токен отмены запроса.</param>
        /// <response code="200">Список найденных продуктов.</response>
        /// <response code="400">Некорректный поисковый запрос.</response>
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

                return Ok(products);
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new ProblemDetails
                {
                    Title = "Ошибка внешнего API",
                    Detail = "Не удалось получить данные из Open Food Facts.",
                    Status = 502
                });
            }
            catch (OperationCanceledException)
                when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(504, new ProblemDetails
                {
                    Title = "Превышено время ожидания",
                    Detail = "Внешний сервис не ответил вовремя.",
                    Status = 504
                });
            }
            catch (JsonException)
            {
                return StatusCode(502, new ProblemDetails
                {
                    Title = "Ошибка обработки данных",
                    Detail = "Внешний сервис вернул некорректный JSON.",
                    Status = 502
                });
            }
        }
    }
}
