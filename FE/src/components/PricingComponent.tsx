import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

interface PricingProps {
  isUserArea?: boolean;
  onPlanSelect?: (plan: string) => void;
}

export default function PricingComponent({
  isUserArea = false,
  onPlanSelect,
}: PricingProps) {
  const handlePlanClick = (plan: string) => {
    if (onPlanSelect) {
      onPlanSelect(plan);
    }
  };

  return (
    <section className="relative min-h-screen bg-[#043873] overflow-hidden">
      {/* Curved Background Pattern */}
      <div
        className="absolute inset-0 bg-no-repeat bg-cover bg-center"
        style={{
          backgroundImage: `url('/images/pricing.svg')`,
        }}
      ></div>

      <div
        className={`container mx-auto px-4 ${
          isUserArea ? "pt-8 pb-12" : "pt-32 pb-20"
        } relative min-h-screen flex flex-col justify-center`}
      >
        {/* Header Text */}
        <div className="text-center mb-16">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-blue-100">
            Choose the perfect plan for your needs
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Starter Plan */}
          <Card className="bg-gray-100 rounded-2xl shadow-2xl border-0 overflow-hidden flex flex-col">
            <CardContent className="px-8 flex flex-col flex-1">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Starter Plan
                </h3>
                <div className="text-4xl font-bold text-gray-900 mb-4">
                  0vnđ
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Ideal for those who want to quickly experience AI technology
                  before upgrading.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-center justify-center mb-6">
                  <div className="flex-1 h-px bg-gray-600"></div>
                  <span className="px-4 text-gray-500 font-medium text-sm">
                    {`What's Included:`}
                  </span>
                  <div className="flex-1 h-px bg-gray-600"></div>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">
                      Basic AI feedback on interview answers (text- only).
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">
                      AI- CV evaluation(5 times/day)
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">
                      Management CVs(50CVs)
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-auto">
                <Button
                  className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-lg font-semibold"
                  onClick={() => handlePlanClick("starter")}
                >
                  {isUserArea ? "Current Plan" : "Get Started"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Plan - Most Popular */}
          <Card className="bg-black rounded-2xl shadow-2xl border-0 overflow-hidden relative transform scale-105 flex flex-col">
            <div className="absolute top-4 right-4">
              <div className="relative inline-block rounded-full bg-gradient-to-r from-[#19FF04] via-[#03FFFF] to-[#FF00EA] shadow-[0_0_40px_rgba(255,255,255,0.3)] p-0.5">
                <div className="bg-black rounded-full">
                  <button className="px-4 py-1 text-white font-bold text-lg rounded-full">
                    Most Popular
                  </button>
                </div>
              </div>
            </div>
            <CardContent className="py-4 px-8 flex flex-col flex-1">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">
                  Monthly Plan
                </h3>
                <div className="flex items-baseline mb-6">
                  <span className="text-4xl font-bold text-white">
                    120.000vnđ
                  </span>
                  <span className="text-gray-400 text-lg ml-2">/mo</span>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Suitable for working people who regularly need support to
                  improve their CV, practice in-depth AI interviews, and receive
                  career recommendations.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-center justify-center mb-6">
                  <div className="flex-1 h-px bg-gray-600"></div>
                  <span className="px-4 text-gray-400 font-medium text-sm">
                    {`What's Included:`}
                  </span>
                  <div className="flex-1 h-px bg-gray-600"></div>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">
                      Advanced AI feedback (voice-based response evaluation).
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">
                      Unlimited AI-powered CV evaluations
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">
                      Management CVs(Unlimited)
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">
                      Personalized AI interview simulations.
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">
                      Career path recommendation.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-auto">
                <Button
                  className="w-full bg-white hover:bg-gray-100 text-black py-3 rounded-lg font-semibold"
                  onClick={() => handlePlanClick("monthly")}
                >
                  {isUserArea ? "Upgrade to Pro" : "Get Started"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Annual Plan */}
          <Card className="bg-gray-100 rounded-2xl shadow-2xl border-0 overflow-hidden flex flex-col">
            <CardContent className="px-8 flex flex-col flex-1">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Annual Plan
                </h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900">
                    960.000vnđ
                  </span>
                  <span className="text-green-600 text-sm font-semibold">
                    (save 20%)
                  </span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  For serious users who want to invest long-term, optimize costs
                  and enjoy premium privileges.
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-center justify-center mb-6">
                  <div className="flex-1 h-px bg-gray-600"></div>
                  <span className="px-4 text-gray-500 font-medium text-sm">
                    {`What's Included:`}
                  </span>
                  <div className="flex-1 h-px bg-gray-600"></div>
                </div>
                <div className="text-center mb-6">
                  <span className="text-lg font-semibold text-gray-700">
                    All Monthly Plan Features
                  </span>
                  <div className="text-4xl font-bold text-gray-900 mt-2">+</div>
                </div>
                <ul className="space-y-4">
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">
                      Exclusive early access to new AI features
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">
                      Premium job market trend reports every quarter
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-auto">
                <Button
                  className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-lg font-semibold"
                  onClick={() => handlePlanClick("annual")}
                >
                  {isUserArea ? "Contact Sales" : "Get Started"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
