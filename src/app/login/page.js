import Image from "next/image";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel: login form */}
      <div className="flex flex-1 flex-col justify-center px-8 sm:px-12 py-14 md:py-20 bg-white w-full md:w-1/2">
        <div className="max-w-md mx-auto w-full">
          <h1 className="text-4xl font-bold text-gray-900">Login</h1>
          <p className="mt-2 text-gray-600">
            Welcome back! Please log in below.
          </p>

          <form className="mt-8 space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                type="text"
                id="username"
                required
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:ring-green-600 focus:border-green-600 sm:text-sm"
                placeholder="Enter your username"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                required
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:ring-green-600 focus:border-green-600 sm:text-sm"
                placeholder="********"
              />
            </div>

            {/* Sign In button */}
            <button
              type="submit"
              className="w-full flex justify-center py-3 px-6 border border-transparent rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 text-lg font-medium transition"
            >
              Sign In
            </button>

            {/* Create New Account button */}
            <button
              type="button"
              className="w-full flex justify-center py-3 px-6 border border-green-600 rounded-lg shadow-sm text-green-600 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 text-lg font-medium transition"
            >
              Create New Account
            </button>
          </form>
        </div>
      </div>

      {/* Right panel: big pizza image */}
      <div className="hidden md:flex md:w-1/2 relative">
        <Image
          src="/images/pizza.jpg"
          alt="Delicious pizza"
          fill
          className="object-cover"
          priority
        />
      </div>
    </div>
  );
}
