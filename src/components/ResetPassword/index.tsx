import Button from '@app/components/Common/Button';
import SensitiveInput from '@app/components/Common/SensitiveInput';
import EntryLayout from '@app/components/Layout/EntryLayout';
import globalMessages from '@app/i18n/globalMessages';
import { LifebuoyIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { Form, Formik } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import * as Yup from 'yup';

const messages = defineMessages({
  passwordreset: 'Password Reset',
  resetpassword: 'Reset your password',
  password: 'Password',
  confirmpassword: 'Confirm Password',
  validationpasswordrequired: 'You must provide a password',
  validationpasswordmatch: 'Passwords must match',
  validationpasswordminchars:
    'Password is too short; should be a minimum of 8 characters',
  gobacklogin: 'Return to Sign-In Page',
  resetpasswordsuccessmessage: 'Password reset successfully!',
});

const ResetPassword = () => {
  const intl = useIntl();
  const router = useRouter();
  const [hasSubmitted, setSubmitted] = useState(false);

  const guid = router.query.guid;

  const ResetSchema = Yup.object().shape({
    password: Yup.string()
      .required(intl.formatMessage(messages.validationpasswordrequired))
      .min(8, intl.formatMessage(messages.validationpasswordminchars)),
    confirmPassword: Yup.string()
      .required(intl.formatMessage(messages.validationpasswordmatch))
      .test(
        'passwords-match',
        intl.formatMessage(messages.validationpasswordmatch),
        function (value) {
          return this.parent.password === value;
        }
      ),
  });

  return (
    <>
      <EntryLayout title={intl.formatMessage(messages.resetpassword)}>
        {hasSubmitted ? (
          <>
            <p className="text-gray-300">
              {intl.formatMessage(messages.resetpasswordsuccessmessage)}
            </p>
            <span className="mt-6 flex">
              <Link href="/login" passHref>
                <Button as="a" buttonType="ghost">
                  {intl.formatMessage(messages.gobacklogin)}
                </Button>
              </Link>
            </span>
          </>
        ) : (
          <Formik
            initialValues={{
              confirmPassword: '',
              password: '',
            }}
            validationSchema={ResetSchema}
            onSubmit={async (values) => {
              const response = await axios.post(
                `/api/v1/auth/reset-password/${guid}`,
                {
                  password: values.password,
                }
              );

              if (response.status === 200) {
                setSubmitted(true);
              }
            }}
          >
            {({ errors, touched, isSubmitting, isValid }) => {
              return (
                <Form>
                  <div>
                    <label htmlFor="password" className="text-label">
                      {intl.formatMessage(messages.password)}
                    </label>
                    <div className="mt-1 mb-2 sm:col-span-2 sm:mt-0">
                      <div className="form-input-field">
                        <SensitiveInput
                          as="field"
                          id="password"
                          name="password"
                          type="password"
                          autoComplete="new-password"
                        />
                      </div>
                      {errors.password &&
                        touched.password &&
                        typeof errors.password === 'string' && (
                          <div className="error">{errors.password}</div>
                        )}
                    </div>
                    <label htmlFor="confirmPassword" className="text-label">
                      {intl.formatMessage(messages.confirmpassword)}
                    </label>
                    <div className="mt-1 mb-2 sm:col-span-2 sm:mt-0">
                      <div className="form-input-field">
                        <SensitiveInput
                          as="field"
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                        />
                      </div>
                      {errors.confirmPassword && touched.confirmPassword && (
                        <div className="error">{errors.confirmPassword}</div>
                      )}
                    </div>
                  </div>
                  <div className="mt-6">
                    <div className="flex justify-end">
                      <span className="inline-flex">
                        <Button
                          buttonType="primary"
                          type="submit"
                          disabled={isSubmitting || !isValid}
                        >
                          <LifebuoyIcon />
                          <span>
                            {isSubmitting
                              ? intl.formatMessage(globalMessages.saving)
                              : intl.formatMessage(globalMessages.save)}
                          </span>
                        </Button>
                      </span>
                    </div>
                  </div>
                </Form>
              );
            }}
          </Formik>
        )}
      </EntryLayout>
    </>
  );
};

export default ResetPassword;
