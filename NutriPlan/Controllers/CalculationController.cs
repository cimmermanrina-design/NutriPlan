using Microsoft.AspNetCore.Mvc;
using NutriPlan.Models;
using NutriPlan.Services;

namespace NutriPlan.Controllers
{
    /// <summary>
    /// Контроллер расчёта пищевой ценности блюд.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class CalculationController : ControllerBase
    {
        private readonly CalculationService _calculationService;

        private static List<CalculationResult> _calculations = new();

        public CalculationController(CalculationService calculationService)
        {
            _calculationService = calculationService;
        }

        /// <summary>
        /// Получение списка выполненных расчётов.
        /// </summary>
        /// <remarks>
        /// Возвращает список ранее рассчитанных блюд
        /// с указанием их веса, калорийности, белков,
        /// жиров и углеводов.
        /// </remarks>
        /// <response code="200">
        /// Список расчётов успешно получен.
        /// </response>
        [HttpGet]
        [ProducesResponseType(typeof(List<CalculationResult>), 200)]
        public ActionResult<List<CalculationResult>> Get()
        {
            return Ok(_calculations);
        }

        /// <summary>
        /// Расчёт пищевой ценности блюда.
        /// </summary>
        /// <remarks>
        /// Рассчитывает общую калорийность, количество
        /// белков, жиров и углеводов на основе состава
        /// блюда и веса каждого ингредиента.
        /// </remarks>
        /// <param name="request">
        /// Название блюда и список его ингредиентов.
        /// </param>
        /// <response code="200">
        /// Расчёт успешно выполнен.
        /// </response>
        /// <response code="400">
        /// Переданы некорректные входные данные.
        /// </response>
        [HttpPost]
        [ProducesResponseType(typeof(CalculationResult), 200)]
        [ProducesResponseType(400)]
        public ActionResult<CalculationResult> Post(
            [FromBody] CalculationRequest request)
        {
            try
            {
                var result = _calculationService.Calculate(
                    request.DishName,
                    request.Ingredients);

                result.Id = _calculations.Count + 1;

                _calculations.Add(result);

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return Problem(
                    statusCode: 400,
                    title: "Ошибка расчёта",
                    detail: ex.Message);
            }
        }
    }

    /// <summary>
    /// Модель запроса на расчёт пищевой ценности блюда.
    /// </summary>
    public class CalculationRequest
    {
        /// <summary>
        /// Название блюда.
        /// </summary>
        public string DishName { get; set; } = string.Empty;

        /// <summary>
        /// Список ингредиентов блюда.
        /// </summary>
        public List<Ingredient> Ingredients { get; set; } = new();
    }
}