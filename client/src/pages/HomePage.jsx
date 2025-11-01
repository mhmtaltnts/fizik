import {
  FaAtom,
  FaChartLine,
  FaVideo,
  FaBookOpen,
  FaUserGraduate,
  FaChalkboardTeacher,
} from "react-icons/fa";
import { GiLightningHelix } from "react-icons/gi";
import { MdScience } from "react-icons/md";
import { useState } from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("lessons");
  const features = [
    {
      icon: <FaAtom className="h-8 w-8" />,
      title: "Konu Anlatımları",
      description: "Müfredata uygun detaylı fizik konu anlatımları",
    },
    {
      icon: <GiLightningHelix className="h-8 w-8" />,
      title: "Animasyonlar",
      description:
        "Karmaşık fizik kavramlarını anlamanızı kolaylaştıran interaktif animasyonlar",
    },
    {
      icon: <FaChartLine className="h-8 w-8" />,
      title: "Soru Çözümleri",
      description: "Adım adım çözümlü örnekler ve sınav soruları",
    },
    {
      icon: <MdScience className="h-8 w-8" />,
      title: "Deneyler",
      description: "Sanal laboratuvar ile fizik deneylerini keşfedin",
    },
  ];

  const popularTopics = [
    { name: "Hareket ve Kuvvet", progress: 75 },
    { name: "Elektrik ve Manyetizma", progress: 60 },
    { name: "Dalgalar", progress: 45 },
    { name: "Modern Fizik", progress: 30 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h1 className="mb-6 text-4xl font-bold text-gray-900 md:text-6xl">
              Fizik Öğrenmek Artık{" "}
              <span className="text-blue-600">Daha Kolay</span>
            </h1>
            <p className="mx-auto mb-10 max-w-3xl text-xl text-gray-600">
              9-12. sınıf fizik müfredatına uygun, interaktif öğrenme deneyimi
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/login"
                className="px-6 py-3 font-medium text-blue-600 hover:underline"
              >
                Giriş Yap
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-8 py-4 font-medium text-white shadow-lg transition duration-300 hover:bg-blue-700"
              >
                Ücretsiz Kayıt Ol
              </Link>
              <Link
                to="/konular"
                className="rounded-lg bg-white px-8 py-4 font-medium text-blue-600 shadow-lg transition duration-300 hover:bg-gray-100"
              >
                Konuları Keşfet
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              Neden Bizimle Fizik Öğrenmelisiniz?
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Fizik derslerini eğlenceli ve etkili hale getiren özelliklerimiz
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="rounded-xl bg-blue-50 p-6 transition duration-300 hover:shadow-lg"
              >
                <div className="mb-4 text-blue-600">{feature.icon}</div>
                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Tabs Section */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex justify-center">
            <div className="inline-flex rounded-lg bg-white p-1 shadow">
              <button
                onClick={() => setActiveTab("lessons")}
                className={`rounded-md px-6 py-3 font-medium ${activeTab === "lessons" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                <FaBookOpen className="mr-2 inline" /> Dersler
              </button>
              <button
                onClick={() => setActiveTab("videos")}
                className={`rounded-md px-6 py-3 font-medium ${activeTab === "videos" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                <FaVideo className="mr-2 inline" /> Video Anlatımlar
              </button>
              <button
                onClick={() => setActiveTab("quizzes")}
                className={`rounded-md px-6 py-3 font-medium ${activeTab === "quizzes" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
              >
                <FaChartLine className="mr-2 inline" /> Testler
              </button>
            </div>
          </div>

          {activeTab === "lessons" && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-xl bg-white shadow-md transition duration-300 hover:shadow-lg"
                >
                  <div className="flex h-48 items-center justify-center bg-blue-100">
                    <FaAtom className="text-6xl text-blue-600" />
                  </div>
                  <div className="p-6">
                    <h3 className="mb-2 text-xl font-semibold text-gray-900">
                      Fizik {9 + item}. Sınıf Konuları
                    </h3>
                    <p className="mb-4 text-gray-600">
                      Tüm müfredat konularını kapsayan ders anlatımları
                    </p>
                    <Link
                      to={`/konular/${9 + item}-sinif`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      Konuları Gör →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "videos" && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-xl bg-white shadow-md transition duration-300 hover:shadow-lg"
                >
                  <div className="relative flex h-48 items-center justify-center bg-blue-100">
                    <FaVideo className="text-6xl text-blue-600" />
                    <div className="bg-opacity-70 absolute right-4 bottom-4 rounded bg-black px-2 py-1 text-sm text-white">
                      15:24
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="mb-2 text-xl font-semibold text-gray-900">
                      Elektrik Akımı Video Anlatım
                    </h3>
                    <p className="mb-4 text-gray-600">
                      Ohm Kanunu ve devrelerle ilgili detaylı anlatım
                    </p>
                    <Link
                      to="/video/elektrik-akimi"
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      Videoyu İzle →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "quizzes" && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-xl bg-white shadow-md transition duration-300 hover:shadow-lg"
                >
                  <div className="flex h-48 items-center justify-center bg-blue-100">
                    <FaChartLine className="text-6xl text-blue-600" />
                  </div>
                  <div className="p-6">
                    <h3 className="mb-2 text-xl font-semibold text-gray-900">
                      Hareket Testi
                    </h3>
                    <p className="mb-4 text-gray-600">
                      20 soruluk çözümlü test
                    </p>
                    <Link
                      to="/test/hareket"
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      Teste Başla →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Progress Section */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              Popüler Konular
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-gray-600">
              Öğrencilerin en çok çalıştığı konular
            </p>
          </div>

          <div className="mx-auto max-w-3xl">
            {popularTopics.map((topic, index) => (
              <div key={index} className="mb-6">
                <div className="mb-2 flex justify-between">
                  <span className="font-medium text-gray-900">
                    {topic.name}
                  </span>
                  <span className="text-blue-600">{topic.progress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-gray-200">
                  <div
                    className="h-2.5 rounded-full bg-blue-600"
                    style={{ width: `${topic.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl">
            Fizik öğrenmeye hazır mısınız?
          </h2>
          <p className="mx-auto mb-10 max-w-3xl text-xl text-blue-100">
            Hemen ücretsiz hesap oluşturun ve tüm içeriklere erişin
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="rounded-lg bg-white px-8 py-4 font-medium text-blue-600 shadow-lg transition duration-300 hover:bg-gray-100"
            >
              Ücretsiz Kayıt Ol
            </Link>
            <Link
              to="/demo"
              className="hover:bg-opacity-10 rounded-lg border-2 border-white px-8 py-4 font-medium text-white transition duration-300 hover:bg-white"
            >
              Demo İzle
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
