
using Microsoft.AspNetCore.Mvc;
using NutriPlan.Models;
using NutriPlan.Services;

namespace NutriPlan.Controllers
{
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

        [HttpGet]
        public ActionResult<List<CalculationResult>> Get()
        {
            return Ok(_calculations);
        }

        [HttpPost]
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
                return BadRequest(new { error = ex.Message });
            }
        }
    }

    public class CalculationRequest
    {
        public string DishName { get; set; } = string.Empty;

        public List<Ingredient> Ingredients { get; set; } = new();
    }
}